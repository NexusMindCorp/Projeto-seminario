import { GoogleGenAI } from '@google/genai'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import type { Plugin } from 'vite'
import type {
  OrchestrationPlan,
  OrchestrationRequest,
} from '../types/orchestration.ts'
import {
  montarPlanoDeterministico,
  montarPromptOrquestracao,
  ORCHESTRATION_PLAN_JSON_SCHEMA,
  sanitizarEAplicarLimitesHardware,
  validarRequisicaoOrquestracao,
} from './orchestratorEngine.ts'

const ORCHESTRATE_ENDPOINT = '/api/orchestrate'
const MAX_BODY_BYTES = 64 * 1024
const DEFAULT_TIMEOUT_MS = 8000
const LOCAL_LLM_TIMEOUT_MS = 18000
const DEFAULT_GEMINI_503_RETRY_DELAY_MS = 600
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'

const COMPACT_ALT_SCHEMA_HINT =
  'Responda APENAS JSON compacto (textos curtos de 1 frase) com chaves: videoLayout("single_saving"|"pip_hd"|"multiview_uhd"), secondaryVideoEnabled(bool), secondaryVideoQuality("disabled"|"hd"|"uhd"), graphicsMode("compact_card"|"expanded_tactical"|"full_broadcast_hud"), multimodalMode("remote_only"|"voice"|"voice_and_gesture"), aiHeadline(string), aiTacticalNote(string), enabledPieces(string[]), blockedPieces(string[]), sensoryModule({enabled(bool),reason(string),lightColorHex("#RRGGBB"),lightPattern("steady"|"pulse"|"flash"),lightIntensity(0-100),targetTemperatureC(16-30),acMode("eco"|"cool"|"boost")}), reasoning(string).'

export interface OrchestratorEnvConfig {
  llmPrimary?: 'gemini' | 'alt'
  geminiApiKey?: string
  geminiModel?: string
  altLlmApiKey?: string
  altLlmBaseUrl?: string
  altLlmModel?: string
}

export interface OrchestratorDependencies {
  env?: OrchestratorEnvConfig
  timeoutMs?: number
  retryDelayMs?: number
  callGemini?: (
    request: OrchestrationRequest,
    apiKey: string,
    timeoutMs: number,
    model?: string,
  ) => Promise<unknown>
  callAltLlm?: (
    request: OrchestrationRequest,
    config: Required<Pick<OrchestratorEnvConfig, 'altLlmApiKey' | 'altLlmBaseUrl'>> & {
      altLlmModel?: string
    },
    timeoutMs: number,
  ) => Promise<unknown>
}

interface OrchestratorErrorBody {
  error: {
    code: number
    description: string
  }
}

function enviarJson(
  res: ServerResponse,
  statusCode: number,
  body: OrchestrationPlan | OrchestratorErrorBody,
): void {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

function ehUrlAlternativaPermitida(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol === 'https:') {
      return true
    }
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    )
  } catch {
    return false
  }
}

async function lerCorpoJson(
  req: IncomingMessage,
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; message: string }> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = []
    let totalBytes = 0
    let finished = false

    req.on('data', (chunk: Buffer) => {
      if (finished) {
        return
      }
      totalBytes += chunk.length
      if (totalBytes > MAX_BODY_BYTES) {
        finished = true
        resolve({
          ok: false,
          status: 413,
          message: 'Payload excede o limite máximo permitido (64 KB).',
        })
        return
      }
      chunks.push(chunk)
    })

    req.on('end', () => {
      if (finished) {
        return
      }
      finished = true
      const rawText = Buffer.concat(chunks).toString('utf8').trim()
      if (!rawText) {
        resolve({
          ok: false,
          status: 400,
          message: 'Corpo da requisição ausente.',
        })
        return
      }
      try {
        resolve({ ok: true, data: JSON.parse(rawText) as unknown })
      } catch {
        resolve({
          ok: false,
          status: 400,
          message: 'JSON inválido no corpo da requisição.',
        })
      }
    })

    req.on('error', () => {
      if (finished) {
        return
      }
      finished = true
      resolve({
        ok: false,
        status: 400,
        message: 'Erro de leitura do corpo da requisição.',
      })
    })
  })
}

async function comTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string,
): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
          reject(new Error(`Timeout (${timeoutMs}ms) em ${label}`))
        }, timeoutMs)
      }),
    ])
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId)
    }
  }
}

async function chamarGeminiPadrao(
  request: OrchestrationRequest,
  apiKey: string,
  timeoutMs: number,
  model = DEFAULT_GEMINI_MODEL,
): Promise<unknown> {
  const ai = new GoogleGenAI({ apiKey })
  const { systemInstruction, userPrompt } = montarPromptOrquestracao(request)

  const response = await comTimeout(
    ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.55,
        responseMimeType: 'application/json',
        responseJsonSchema: ORCHESTRATION_PLAN_JSON_SCHEMA,
      },
    }),
    timeoutMs,
    model,
  )

  if (!response.text) {
    throw new Error('Resposta vazia retornada pelo Gemini.')
  }

  return JSON.parse(response.text) as unknown
}

function extrairTextoJson(rawContent: string): string {
  const trimmed = rawContent.trim()
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  return fencedMatch ? fencedMatch[1].trim() : trimmed
}

async function chamarProvedorAlternativo(
  request: OrchestrationRequest,
  config: Required<Pick<OrchestratorEnvConfig, 'altLlmApiKey' | 'altLlmBaseUrl'>> & {
    altLlmModel?: string
  },
  timeoutMs: number,
): Promise<unknown> {
  if (!ehUrlAlternativaPermitida(config.altLlmBaseUrl)) {
    throw new Error('ALT_LLM_BASE_URL inválida ou protocolo não permitido.')
  }

  const { systemInstruction, userPrompt } = montarPromptOrquestracao(request)
  const altSystemInstruction = `${systemInstruction}\n${COMPACT_ALT_SCHEMA_HINT}`
  const isLocalHost =
    config.altLlmBaseUrl.includes('localhost') ||
    config.altLlmBaseUrl.includes('127.0.0.1')
  const effectiveTimeout = isLocalHost
    ? Math.max(timeoutMs, LOCAL_LLM_TIMEOUT_MS)
    : timeoutMs
  const controller = new AbortController()
  const timerId = setTimeout(() => controller.abort(), effectiveTimeout)

  try {
    const endpoint = `${config.altLlmBaseUrl.replace(/\/$/, '')}/chat/completions`
    const isOpenRouter = config.altLlmBaseUrl.includes('openrouter.ai')
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.altLlmApiKey}`,
    }
    if (isOpenRouter) {
      headers['HTTP-Referer'] = 'http://localhost:5173'
      headers['X-OpenRouter-Title'] = 'AdaptiveDTV+ AI'
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.altLlmModel || 'openrouter/free',
        temperature: 0.45,
        max_tokens: 768,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: altSystemInstruction },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`ALT_LLM retornou HTTP ${response.status}`)
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = payload.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('ALT_LLM retornou conteúdo vazio.')
    }

    return JSON.parse(extrairTextoJson(content)) as unknown
  } finally {
    clearTimeout(timerId)
  }
}

function resolverConfigAmbiente(explicit?: OrchestratorEnvConfig): OrchestratorEnvConfig {
  const rawPrimary = (
    explicit?.llmPrimary ?? process.env.LLM_PRIMARY
  )?.toLowerCase()

  return {
    llmPrimary: rawPrimary === 'alt' ? 'alt' : 'gemini',
    geminiApiKey: explicit?.geminiApiKey ?? process.env.GEMINI_API_KEY,
    geminiModel: explicit?.geminiModel ?? process.env.GEMINI_MODEL,
    altLlmApiKey: explicit?.altLlmApiKey ?? process.env.ALT_LLM_API_KEY,
    altLlmBaseUrl: explicit?.altLlmBaseUrl ?? process.env.ALT_LLM_BASE_URL,
    altLlmModel: explicit?.altLlmModel ?? process.env.ALT_LLM_MODEL,
  }
}

function ehErroTransitorio503(error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    if ((error as { status?: unknown }).status === 503) {
      return true
    }
  }
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('503') || message.includes('UNAVAILABLE')
}

function aguardarMs(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve()
  }
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Executa a orquestração em 3 camadas de resiliência:
 * - Ordem configurável via `LLM_PRIMARY=gemini|alt` (ex.: Gemini primeiro, Ollama como backup)
 * - 1 retry rápido em pico transitório 503 UNAVAILABLE no Gemini
 * - Camada 3: Motor determinístico local aderente à ABNT NBR 25608:2025
 */
export async function orquestrarRequisicao(
  request: OrchestrationRequest,
  options: {
    forceFallback?: boolean
    deps?: OrchestratorDependencies
  } = {},
): Promise<OrchestrationPlan> {
  const startedAt = performance.now()
  const deps = options.deps ?? {}
  const timeoutMs = deps.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const retryDelayMs = deps.retryDelayMs ?? DEFAULT_GEMINI_503_RETRY_DELAY_MS
  const env = resolverConfigAmbiente(deps.env)

  const tentarGemini = async (): Promise<OrchestrationPlan | null> => {
    if (!env.geminiApiKey?.trim()) {
      return null
    }
    const invokeGemini = deps.callGemini ?? chamarGeminiPadrao
    const model = env.geminiModel?.trim() || DEFAULT_GEMINI_MODEL
    const apiKey = env.geminiApiKey.trim()

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const rawCandidate = await invokeGemini(request, apiKey, timeoutMs, model)
        return sanitizarEAplicarLimitesHardware(
          rawCandidate,
          request,
          'gemini_live',
          performance.now() - startedAt,
        )
      } catch (error: unknown) {
        if (attempt === 0 && ehErroTransitorio503(error)) {
          await aguardarMs(retryDelayMs)
          continue
        }
        const reason =
          error instanceof Error ? error.message.slice(0, 180) : 'erro desconhecido'
        console.warn(`[AdaptiveDTV+ AI] Gemini indisponível: ${reason}`)
        return null
      }
    }
    return null
  }

  const tentarProvedorAlternativo = async (): Promise<OrchestrationPlan | null> => {
    if (!env.altLlmApiKey?.trim() || !env.altLlmBaseUrl?.trim()) {
      return null
    }
    try {
      const invokeAlt = deps.callAltLlm ?? chamarProvedorAlternativo
      const rawCandidate = await invokeAlt(
        request,
        {
          altLlmApiKey: env.altLlmApiKey.trim(),
          altLlmBaseUrl: env.altLlmBaseUrl.trim(),
          altLlmModel: env.altLlmModel?.trim(),
        },
        timeoutMs,
      )
      return sanitizarEAplicarLimitesHardware(
        rawCandidate,
        request,
        'alt_llm',
        performance.now() - startedAt,
      )
    } catch (error: unknown) {
      const reason =
        error instanceof Error ? error.message.slice(0, 180) : 'erro desconhecido'
      console.warn(`[AdaptiveDTV+ AI] Provedor alternativo indisponível: ${reason}`)
      return null
    }
  }

  if (!options.forceFallback) {
    const camadas =
      env.llmPrimary === 'alt'
        ? [tentarProvedorAlternativo, tentarGemini]
        : [tentarGemini, tentarProvedorAlternativo]

    for (const executarCamada of camadas) {
      const plan = await executarCamada()
      if (plan) {
        return plan
      }
    }
  }

  return montarPlanoDeterministico(request, performance.now() - startedAt)
}

export function criarMiddlewareOrquestracao(deps?: OrchestratorDependencies) {
  return async function middlewareOrquestracao(
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ): Promise<void> {
    if (!req.url) {
      next()
      return
    }

    const parsedUrl = new URL(req.url, 'http://localhost')
    if (parsedUrl.pathname !== ORCHESTRATE_ENDPOINT) {
      next()
      return
    }

    if (req.method !== 'POST') {
      enviarJson(res, 405, {
        error: {
          code: 405,
          description: 'Método não permitido. Utilize POST /api/orchestrate.',
        },
      })
      return
    }

    const bodyResult = await lerCorpoJson(req)
    if (!bodyResult.ok) {
      enviarJson(res, bodyResult.status, {
        error: {
          code: bodyResult.status,
          description: bodyResult.message,
        },
      })
      return
    }

    const validated = validarRequisicaoOrquestracao(bodyResult.data)
    if (!validated) {
      enviarJson(res, 400, {
        error: {
          code: 400,
          description:
            'Payload inválido. Informe profileId, platformCapabilities e sceneEvent válidos.',
        },
      })
      return
    }

    const forceFallback = parsedUrl.searchParams.get('forceFallback') === 'true'
    const plan = await orquestrarRequisicao(validated, { forceFallback, deps })
    enviarJson(res, 200, plan)
  }
}

function resolverBinarioOllama(): string {
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    const winDefault = path.join(
      process.env.LOCALAPPDATA,
      'Programs',
      'Ollama',
      'ollama.exe',
    )
    if (fs.existsSync(winDefault)) {
      return winDefault
    }
  }
  return 'ollama'
}

function ehUrlOllamaLocal(rawUrl?: string): boolean {
  if (!rawUrl) {
    return false
  }
  try {
    const parsed = new URL(rawUrl)
    return (
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
      parsed.port === '11434'
    )
  } catch {
    return false
  }
}

async function garantirOllamaLocalAtivo(altLlmBaseUrl?: string): Promise<void> {
  if (!ehUrlOllamaLocal(altLlmBaseUrl)) {
    return
  }

  try {
    const probe = await fetch('http://127.0.0.1:11434/api/tags', {
      signal: AbortSignal.timeout(800),
    })
    if (probe.ok) {
      return
    }
  } catch {
    // Ainda não está rodando; tentaremos iniciar abaixo
  }

  const binary = resolverBinarioOllama()
  try {
    const child = spawn(binary, ['serve'], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    })
    child.on('error', () => {
      console.warn(
        '[AdaptiveDTV+ AI] Ollama local não encontrado; seguindo com Gemini + Contingência Local.',
      )
    })
    child.unref()
  } catch {
    console.warn(
      '[AdaptiveDTV+ AI] Não foi possível iniciar o Ollama local automaticamente.',
    )
  }
}

/**
 * Plugin Vite local que expõe `POST /api/orchestrate` no servidor de desenvolvimento
 * e preview, mantendo segredos de API restritos ao processo Node.
 */
export function pluginOrquestradorIA(env?: OrchestratorEnvConfig): Plugin {
  const middleware = criarMiddlewareOrquestracao({ env })

  return {
    name: 'adaptive-dtv-ai-orchestrator',
    configureServer(server) {
      void garantirOllamaLocalAtivo(
        env?.altLlmBaseUrl ?? process.env.ALT_LLM_BASE_URL,
      )
      server.middlewares.use((req, res, next) => {
        void middleware(req, res, next)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void middleware(req, res, next)
      })
    },
  }
}
