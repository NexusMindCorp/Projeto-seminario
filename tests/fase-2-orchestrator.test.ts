import assert from 'node:assert/strict'
import http from 'node:http'
import { after, before, describe, it } from 'node:test'
import { RECEIVER_PRESETS } from '../src/data/receiver-presets.ts'
import {
  montarPlanoDeterministico,
  montarPromptOrquestracao,
  sanitizarEAplicarLimitesHardware,
  validarRequisicaoOrquestracao,
} from '../src/server/orchestratorEngine.ts'
import {
  criarMiddlewareOrquestracao,
  orquestrarRequisicao,
} from '../src/server/orchestratorMiddleware.ts'
import { resolveSceneAtTime } from '../src/services/broadcastMetadataService.ts'
import {
  ErroRequisicaoOrquestrador,
  solicitarPlanoOrquestracao,
} from '../src/services/orchestratorService.ts'
import {
  assinarBarramentoSensorial,
  ehMensagemBarramentoSensorial,
  montarMensagemSensorial,
} from '../src/services/sensoryBusService.ts'
import type { OrchestrationRequest } from '../src/types/orchestration.ts'

const goalScene = resolveSceneAtTime(119) // scene-08-flamengo-comeback-goal
const outroScene = resolveSceneAtTime(155) // scene-09-match-summary (secondaryCameraAvailable=false)

function makeRequest(
  profileId: 'limited' | 'medium' | 'advanced',
  scene = goalScene,
): OrchestrationRequest {
  return {
    profileId,
    platformCapabilities: RECEIVER_PRESETS[profileId],
    sceneEvent: scene,
  }
}

describe('Fase 2.1 — Motor Determinístico e Sanitização Anti-Alucinação (RBT Nível 2)', () => {
  it('aplica a matriz normativa ABNT corretamente nos 3 perfis durante o clímax do gol', () => {
    const limitedPlan = montarPlanoDeterministico(makeRequest('limited'))
    assert.equal(limitedPlan.videoLayout, 'single_saving')
    assert.equal(limitedPlan.secondaryVideoEnabled, false)
    assert.equal(limitedPlan.secondaryVideoQuality, 'disabled')
    assert.equal(limitedPlan.graphicsMode, 'compact_card')
    assert.equal(limitedPlan.multimodalMode, 'remote_only')
    assert.equal(limitedPlan.sensoryModule.enabled, false)
    assert.equal(limitedPlan.providerSource, 'deterministic_fallback')

    const mediumPlan = montarPlanoDeterministico(makeRequest('medium'))
    assert.equal(mediumPlan.videoLayout, 'pip_hd')
    assert.equal(mediumPlan.secondaryVideoEnabled, true)
    assert.equal(mediumPlan.secondaryVideoQuality, 'hd')
    assert.equal(mediumPlan.graphicsMode, 'expanded_tactical')
    assert.equal(mediumPlan.multimodalMode, 'voice')
    assert.equal(mediumPlan.sensoryModule.enabled, false)

    const advancedPlan = montarPlanoDeterministico(makeRequest('advanced'))
    assert.equal(advancedPlan.videoLayout, 'multiview_uhd')
    assert.equal(advancedPlan.secondaryVideoEnabled, true)
    assert.equal(advancedPlan.secondaryVideoQuality, 'uhd')
    assert.equal(advancedPlan.graphicsMode, 'full_broadcast_hud')
    assert.equal(advancedPlan.multimodalMode, 'voice_and_gesture')
    assert.equal(advancedPlan.sensoryModule.enabled, true)
    assert.equal(advancedPlan.sensoryModule.lightColorHex, '#DC2626')
    assert.equal(advancedPlan.sensoryModule.lightPattern, 'flash')
    assert.equal(advancedPlan.sensoryModule.targetTemperatureC, 19)
  })

  it('desabilita o 2º player quando secondaryCameraAvailable=false mesmo no perfil avançado', () => {
    const plan = montarPlanoDeterministico(makeRequest('advanced', outroScene))
    assert.equal(plan.videoLayout, 'multiview_uhd')
    assert.equal(plan.secondaryVideoEnabled, false)
    assert.equal(plan.secondaryVideoQuality, 'disabled')
    assert.equal(plan.sensoryModule.enabled, true)
  })

  it('suspende vídeo extra, HUD pesado e efeitos sensoriais IoT sob memória crítica (< 64 MB) no perfil avançado', () => {
    const criticalAdvanced = montarPlanoDeterministico({
      profileId: 'advanced',
      platformCapabilities: {
        ...RECEIVER_PRESETS.advanced,
        availableVolatileMemory: 32,
      },
      sceneEvent: goalScene,
    })
    assert.equal(criticalAdvanced.videoLayout, 'single_saving')
    assert.equal(criticalAdvanced.secondaryVideoEnabled, false)
    assert.equal(criticalAdvanced.graphicsMode, 'compact_card')
    assert.equal(criticalAdvanced.sensoryModule.enabled, false)
  })

  it('impõe tetos de hardware e sanitiza valores fora de faixa contra alucinações da LLM', () => {
    const hallucinatedCandidate = {
      videoLayout: 'multiview_uhd',
      secondaryVideoEnabled: true,
      secondaryVideoQuality: 'uhd',
      graphicsMode: 'full_broadcast_hud',
      multimodalMode: 'voice_and_gesture',
      enabledPieces: ['Tudo Liberado'],
      blockedPieces: [],
      sensoryModule: {
        enabled: true,
        reason: 'Alucinação',
        lightColorHex: 'javascript:alert(1)',
        lightPattern: 'strobe_invalid',
        lightIntensity: 999,
        targetTemperatureC: 5,
        acMode: 'turbo_invalid',
      },
      reasoning: 'Tentativa de extrapolar hardware.',
    }

    const clampedLimited = sanitizarEAplicarLimitesHardware(
      hallucinatedCandidate,
      makeRequest('limited'),
      'gemini_live',
      120,
    )
    assert.equal(clampedLimited.videoLayout, 'single_saving')
    assert.equal(clampedLimited.secondaryVideoEnabled, false)
    assert.equal(clampedLimited.multimodalMode, 'remote_only')
    assert.equal(clampedLimited.sensoryModule.enabled, false)
    assert.equal(clampedLimited.providerSource, 'gemini_live')

    // Preserva autonomia da LLM em trade-offs de memória quando o hardware físico permite
    const autonomousMemoryChoice = sanitizarEAplicarLimitesHardware(
      {
        ...hallucinatedCandidate,
        videoLayout: 'pip_hd',
        secondaryVideoEnabled: true,
        secondaryVideoQuality: 'hd',
        graphicsMode: 'expanded_tactical',
      },
      {
        profileId: 'advanced',
        platformCapabilities: {
          ...RECEIVER_PRESETS.advanced,
          availableVolatileMemory: 48,
        },
        sceneEvent: goalScene,
      },
      'gemini_live',
      110,
    )
    assert.equal(autonomousMemoryChoice.videoLayout, 'pip_hd')
    assert.equal(autonomousMemoryChoice.graphicsMode, 'expanded_tactical')

    const sanitizedAdvanced = sanitizarEAplicarLimitesHardware(
      hallucinatedCandidate,
      makeRequest('advanced'),
      'gemini_live',
      95,
    )
    assert.equal(sanitizedAdvanced.sensoryModule.enabled, true)
    assert.match(sanitizedAdvanced.sensoryModule.lightColorHex, /^#[0-9A-F]{6}$/)
    assert.equal(sanitizedAdvanced.sensoryModule.lightIntensity, 100)
    assert.equal(sanitizedAdvanced.sensoryModule.targetTemperatureC, 16)
    assert.equal(sanitizedAdvanced.sensoryModule.lightPattern, 'flash')
    assert.equal(sanitizedAdvanced.sensoryModule.acMode, 'boost')

    // Garante coerência estrutural: pip_hd com hardware disponível sempre ativa secondaryVideoEnabled
    const coherentMedium = sanitizarEAplicarLimitesHardware(
      {
        ...hallucinatedCandidate,
        videoLayout: 'pip_hd',
        secondaryVideoEnabled: false,
        secondaryVideoQuality: 'disabled',
        graphicsMode: 'expanded_tactical',
        multimodalMode: 'voice',
      },
      makeRequest('medium'),
      'gemini_live',
      100,
    )
    assert.equal(coherentMedium.videoLayout, 'pip_hd')
    assert.equal(coherentMedium.secondaryVideoEnabled, true)
    assert.equal(coherentMedium.secondaryVideoQuality, 'hd')
  })

  it('rejeita requisições malformadas na validação de entrada e não vaza editorialSensoryHint no prompt da LLM', () => {
    assert.equal(validarRequisicaoOrquestracao(null), null)
    assert.equal(validarRequisicaoOrquestracao({ profileId: 'invalid' }), null)

    const valid = validarRequisicaoOrquestracao(makeRequest('advanced'))
    assert.ok(valid)

    const { userPrompt } = montarPromptOrquestracao(valid)
    assert.equal(userPrompt.includes('editorialSensoryHint'), false)
  })
})

describe('Fase 2.1 — Resiliência Multi-Camada e Endpoint POST /api/orchestrate (RBT Nível 3)', () => {
  it('usa Camada 1 (gemini_live), faz fallback para Camada 2 (alt_llm) e para Camada 3 (deterministic_fallback)', async () => {
    const req = makeRequest('advanced')

    const livePlan = await orquestrarRequisicao(req, {
      deps: {
        env: { geminiApiKey: 'fake-key' },
        callGemini: async () => ({
          videoLayout: 'multiview_uhd',
          secondaryVideoEnabled: true,
          secondaryVideoQuality: 'uhd',
          graphicsMode: 'full_broadcast_hud',
          multimodalMode: 'voice_and_gesture',
          enabledPieces: ['Multiview UHD', 'IoT'],
          blockedPieces: [],
          sensoryModule: {
            enabled: true,
            reason: 'Gemini decidiu ativar',
            lightColorHex: '#DC2626',
            lightPattern: 'flash',
            lightIntensity: 100,
            targetTemperatureC: 19,
            acMode: 'boost',
          },
          reasoning: 'Orquestrado ao vivo pelo Gemini.',
        }),
      },
    })
    assert.equal(livePlan.providerSource, 'gemini_live')
    assert.equal(livePlan.reasoning, 'Orquestrado ao vivo pelo Gemini.')

    const altPlan = await orquestrarRequisicao(req, {
      deps: {
        env: {
          geminiApiKey: 'fake-key',
          altLlmApiKey: 'fake-alt',
          altLlmBaseUrl: 'https://example.invalid/v1',
        },
        callGemini: async () => {
          throw new Error('429 Too Many Requests')
        },
        callAltLlm: async () => ({
          videoLayout: 'multiview_uhd',
          secondaryVideoEnabled: true,
          secondaryVideoQuality: 'uhd',
          graphicsMode: 'full_broadcast_hud',
          multimodalMode: 'voice_and_gesture',
          enabledPieces: ['Multiview UHD'],
          blockedPieces: [],
          sensoryModule: {
            enabled: true,
            reason: 'ALT LLM ativo',
            lightColorHex: '#EF4444',
            lightPattern: 'pulse',
            lightIntensity: 85,
            targetTemperatureC: 20,
            acMode: 'cool',
          },
          reasoning: 'Orquestrado via provedor alternativo.',
        }),
      },
    })
    assert.equal(altPlan.providerSource, 'alt_llm')

    const fallbackPlan = await orquestrarRequisicao(req, {
      deps: {
        env: { geminiApiKey: 'fake-key' },
        callGemini: async () => {
          throw new Error('Timeout')
        },
      },
    })
    assert.equal(fallbackPlan.providerSource, 'deterministic_fallback')

    // Prioridade LLM_PRIMARY=alt (ex.: Groq como principal e Gemini como backup)
    const groqPrimaryPlan = await orquestrarRequisicao(req, {
      deps: {
        env: {
          llmPrimary: 'alt',
          geminiApiKey: 'fake-key',
          altLlmApiKey: 'fake-groq',
          altLlmBaseUrl: 'https://api.groq.com/openai/v1',
          altLlmModel: 'openai/gpt-oss-20b',
        },
        callAltLlm: async () => ({
          videoLayout: 'multiview_uhd',
          secondaryVideoEnabled: true,
          secondaryVideoQuality: 'uhd',
          graphicsMode: 'full_broadcast_hud',
          multimodalMode: 'voice_and_gesture',
          aiHeadline: 'Gol histórico!',
          aiTacticalNote: 'Virada no final.',
          enabledPieces: ['Multiview UHD'],
          blockedPieces: [],
          sensoryModule: {
            enabled: true,
            reason: 'Groq ativo',
            lightColorHex: '#DC2626',
            lightPattern: 'flash',
            lightIntensity: 95,
            targetTemperatureC: 20,
            acMode: 'boost',
          },
          reasoning: 'Orquestrado via Groq como provedor principal.',
        }),
        callGemini: async () => {
          throw new Error('Não deveria chamar Gemini quando Groq responde')
        },
      },
    })
    assert.equal(groqPrimaryPlan.providerSource, 'alt_llm')

    // Retry rápido (1 tentativa) em erro transitório 503 UNAVAILABLE do Gemini
    let geminiAttempts = 0
    const recoveredFrom503 = await orquestrarRequisicao(req, {
      deps: {
        env: { geminiApiKey: 'fake-key' },
        retryDelayMs: 0,
        callGemini: async () => {
          geminiAttempts += 1
          if (geminiAttempts === 1) {
            throw new Error('503 UNAVAILABLE: high demand')
          }
          return {
            videoLayout: 'multiview_uhd',
            secondaryVideoEnabled: true,
            secondaryVideoQuality: 'uhd',
            graphicsMode: 'full_broadcast_hud',
            multimodalMode: 'voice_and_gesture',
            aiHeadline: 'Recuperado após 503!',
            aiTacticalNote: 'Retry bem-sucedido.',
            enabledPieces: ['Multiview UHD'],
            blockedPieces: [],
            sensoryModule: {
              enabled: true,
              reason: 'Recuperado na 2ª tentativa',
              lightColorHex: '#DC2626',
              lightPattern: 'flash',
              lightIntensity: 95,
              targetTemperatureC: 20,
              acMode: 'boost',
            },
            reasoning: 'Sucesso após retry rápido em 503.',
          }
        },
      },
    })
    assert.equal(geminiAttempts, 2)
    assert.equal(recoveredFrom503.providerSource, 'gemini_live')
  })

  let server: http.Server
  let baseUrl = ''
  const originalFetch = globalThis.fetch

  before(async () => {
    const middleware = criarMiddlewareOrquestracao({
      env: { geminiApiKey: '' },
    })

    server = http.createServer((req, res) => {
      void middleware(req, res, () => {
        res.statusCode = 404
        res.end('Not found')
      })
    })

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve())
    })

    const address = server.address()
    if (!address || typeof address === 'string') {
      throw new Error('Falha ao obter porta do servidor de teste.')
    }
    baseUrl = `http://127.0.0.1:${address.port}`

    globalThis.fetch = ((
      input: Parameters<typeof fetch>[0],
      init?: Parameters<typeof fetch>[1],
    ) => {
      const target =
        typeof input === 'string' && input.startsWith('/')
          ? `${baseUrl}${input}`
          : input
      return originalFetch(target, init)
    }) as typeof fetch
  })

  after(async () => {
    globalThis.fetch = originalFetch
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()))
    })
  })

  it('integra requestOrchestrationPlan via HTTP POST /api/orchestrate e rejeita métodos/payloads inválidos', async () => {
    const plan = await solicitarPlanoOrquestracao(makeRequest('medium'), {
      forceFallback: true,
    })
    assert.equal(plan.videoLayout, 'pip_hd')
    assert.equal(plan.providerSource, 'deterministic_fallback')

    const getRes = await originalFetch(`${baseUrl}/api/orchestrate`)
    assert.equal(getRes.status, 405)

    await assert.rejects(
      () =>
        solicitarPlanoOrquestracao({} as OrchestrationRequest),
      (error: unknown) => {
        assert.ok(error instanceof ErroRequisicaoOrquestrador)
        assert.equal(error.status, 400)
        return true
      },
    )
  })

  it('valida o contrato real HTTP de defaultCallAltLlm (/chat/completions + JSON mode + code fence)', async () => {
    const captured: {
      path: string
      method: string
      auth: string
      body: {
        model?: string
        response_format?: { type?: string }
        messages?: Array<{ role: string; content: string }>
      } | null
    } = {
      path: '',
      method: '',
      auth: '',
      body: null,
    }

    const mockLlmServer = http.createServer((req, res) => {
      captured.path = req.url ?? ''
      captured.method = req.method ?? ''
      captured.auth = String(req.headers.authorization ?? '')

      const chunks: Buffer[] = []
      req.on('data', (chunk: Buffer) => chunks.push(chunk))
      req.on('end', () => {
        captured.body = JSON.parse(
          Buffer.concat(chunks).toString('utf8'),
        ) as typeof captured.body

        const fencedJson = [
          '```json',
          JSON.stringify({
            videoLayout: 'multiview_uhd',
            secondaryVideoEnabled: true,
            secondaryVideoQuality: 'uhd',
            graphicsMode: 'full_broadcast_hud',
            multimodalMode: 'voice_and_gesture',
            aiHeadline: 'Virada no final!',
            aiTacticalNote: 'Pressão máxima na área.',
            enabledPieces: ['Multiview UHD', 'IoT Sala'],
            blockedPieces: [],
            sensoryModule: {
              enabled: true,
              reason: 'Clímax do gol sintetizado pelo provedor alternativo.',
              lightColorHex: '#DC2626',
              lightPattern: 'flash',
              lightIntensity: 95,
              targetTemperatureC: 20,
              acMode: 'boost',
            },
            reasoning: 'Endpoint /chat/completions respondeu JSON válido.',
          }),
          '```',
        ].join('\n')

        res.statusCode = 200
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            choices: [{ message: { content: fencedJson } }],
          }),
        )
      })
    })

    await new Promise<void>((resolve) => {
      mockLlmServer.listen(0, '127.0.0.1', () => resolve())
    })

    try {
      const addr = mockLlmServer.address()
      if (!addr || typeof addr === 'string') {
        throw new Error('Falha ao iniciar servidor mock de ALT_LLM.')
      }

      const plan = await orquestrarRequisicao(makeRequest('advanced'), {
        deps: {
          env: {
            llmPrimary: 'alt',
            altLlmApiKey: 'sk-or-test-key',
            altLlmBaseUrl: `http://127.0.0.1:${addr.port}/v1`,
            altLlmModel: 'openrouter/free',
          },
          timeoutMs: 3000,
        },
      })

      assert.equal(captured.method, 'POST')
      assert.equal(captured.path, '/v1/chat/completions')
      assert.equal(captured.auth, 'Bearer sk-or-test-key')
      assert.equal(captured.body?.model, 'openrouter/free')
      assert.equal(captured.body?.response_format?.type, 'json_object')
      assert.equal(plan.providerSource, 'alt_llm')
      assert.equal(plan.aiHeadline, 'Virada no final!')
      assert.equal(plan.sensoryModule.lightColorHex, '#DC2626')
    } finally {
      await new Promise<void>((resolve, reject) => {
        mockLlmServer.close((err) => (err ? reject(err) : resolve()))
      })
    }
  })
})

describe('Fase 2.4 — Barramento Sensorial BroadcastChannel (RBT Nível 2)', () => {
  it('gera mensagens SENSORY_UPDATE para perfil avançado e SENSORY_STANDBY para limitado/médio', () => {
    const advancedPlan = montarPlanoDeterministico(makeRequest('advanced'))
    const updateMsg = montarMensagemSensorial('advanced', goalScene, advancedPlan)
    assert.equal(updateMsg.type, 'SENSORY_UPDATE')
    assert.equal(ehMensagemBarramentoSensorial(updateMsg), true)

    const limitedPlan = montarPlanoDeterministico(makeRequest('limited'))
    const standbyMsg = montarMensagemSensorial('limited', goalScene, limitedPlan)
    assert.equal(standbyMsg.type, 'SENSORY_STANDBY')
    assert.equal(standbyMsg.payload.enabled, false)
    assert.equal(ehMensagemBarramentoSensorial(standbyMsg), true)
  })

  it('rejeita mensagens maliciosas ou fora do contrato no type guard do barramento', () => {
    assert.equal(ehMensagemBarramentoSensorial(null), false)
    assert.equal(
      ehMensagemBarramentoSensorial({
        type: 'SENSORY_UPDATE',
        timestampIso: '2026-12-13T10:00:00Z',
        profileId: 'advanced',
        sceneId: 'scene-08',
        sceneTitle: 'Gol',
        providerSource: 'gemini_live',
        payload: {
          enabled: true,
          reason: 'Teste',
          lightColorHex: 'red; background:url(x)',
          lightPattern: 'flash',
          lightIntensity: 100,
          targetTemperatureC: 19,
          acMode: 'boost',
        },
      }),
      false,
    )
  })
})

describe('Subfases 3.11 e 3.12 — Progressão Ataque→Gol e Escuta Multi-Canal IoT (RBT Nível 2)', () => {
  it('aplica vermelho firme no ataque (111s) e pulso flash em todos os 3 gols no perfil avançado', () => {
    const normalPlan = montarPlanoDeterministico(
      makeRequest('advanced', resolveSceneAtTime(0)),
    )
    assert.equal(normalPlan.sensoryModule.enabled, true)
    assert.equal(normalPlan.sensoryModule.lightPattern, 'steady')
    assert.equal(normalPlan.sensoryModule.acMode, 'eco')

    const attackScene = resolveSceneAtTime(111)
    assert.equal(attackScene.eventType, 'attack_buildup')
    const attackPlan = montarPlanoDeterministico(
      makeRequest('advanced', attackScene),
    )
    assert.equal(attackPlan.sensoryModule.enabled, true)
    assert.equal(attackPlan.sensoryModule.lightColorHex, '#EF4444')
    assert.equal(attackPlan.sensoryModule.lightPattern, 'steady')
    assert.equal(attackPlan.sensoryModule.acMode, 'cool')

    for (const goalSec of [10, 67, 119]) {
      const scene = resolveSceneAtTime(goalSec)
      assert.equal(scene.eventType, 'goal_climax')
      const advGoalPlan = montarPlanoDeterministico(makeRequest('advanced', scene))
      assert.equal(advGoalPlan.sensoryModule.enabled, true)
      assert.equal(
        advGoalPlan.sensoryModule.lightPattern,
        'flash',
        `Gol em ${goalSec}s deve usar lightPattern=flash`,
      )

      const limitedGoalPlan = montarPlanoDeterministico(
        makeRequest('limited', scene),
      )
      assert.equal(limitedGoalPlan.sensoryModule.enabled, false)
    }
  })

  it('orienta ataque vermelho steady e gol pulsante flash no prompt sem vazar editorialSensoryHint', () => {
    const attackPrompt = montarPromptOrquestracao(
      makeRequest('advanced', resolveSceneAtTime(111)),
    )
    assert.match(attackPrompt.systemInstruction, /attack_buildup/)
    assert.match(attackPrompt.systemInstruction, /goal_climax/)
    assert.match(attackPrompt.systemInstruction, /flash/)
    assert.equal(
      attackPrompt.userPrompt.includes('editorialSensoryHint'),
      false,
    )
  })

  it('assinarBarramentoSensorial entrega eventos válidos via fallback de storage e remove listener no unsubscribe', () => {
    interface TestGlobalEventTarget {
      addEventListener?: (
        type: string,
        listener: (ev: unknown) => void,
      ) => void
      removeEventListener?: (
        type: string,
        listener: (ev: unknown) => void,
      ) => void
    }

    const globalTarget = globalThis as unknown as TestGlobalEventTarget
    const originalAdd = globalTarget.addEventListener
    const originalRemove = globalTarget.removeEventListener
    const listeners = new Map<string, Array<(ev: unknown) => void>>()

    globalTarget.addEventListener = (
      type: string,
      listener: (ev: unknown) => void,
    ) => {
      const current = listeners.get(type) ?? []
      listeners.set(type, [...current, listener])
    }

    globalTarget.removeEventListener = (
      type: string,
      listener: (ev: unknown) => void,
    ) => {
      const current = listeners.get(type) ?? []
      listeners.set(
        type,
        current.filter((item) => item !== listener),
      )
    }

    try {
      const received: string[] = []
      const unsubscribe = assinarBarramentoSensorial((msg) => {
        received.push(`${msg.sceneId}:${msg.payload.lightPattern}`)
      })

      const attackScene = resolveSceneAtTime(111)
      const attackMsg = montarMensagemSensorial(
        'advanced',
        attackScene,
        montarPlanoDeterministico(makeRequest('advanced', attackScene)),
      )
      const goalMsg = montarMensagemSensorial(
        'advanced',
        goalScene,
        montarPlanoDeterministico(makeRequest('advanced', goalScene)),
      )

      const storageListeners = listeners.get('storage') ?? []
      assert.ok(storageListeners.length >= 1)

      for (const listener of storageListeners) {
        listener({
          key: 'tv3-sensory-bus:other',
          newValue: JSON.stringify(attackMsg),
        })
        listener({
          key: 'tv3-sensory-bus:latest',
          newValue: '{json-invalido',
        })
        listener({
          key: 'tv3-sensory-bus:latest',
          newValue: JSON.stringify(attackMsg),
        })
        listener({
          key: 'tv3-sensory-bus:latest',
          newValue: JSON.stringify(goalMsg),
        })
      }

      assert.deepEqual(received, [
        'scene-07-flamengo-buildup-2:steady',
        'scene-08-flamengo-comeback-goal:flash',
      ])

      unsubscribe()
      assert.equal((listeners.get('storage') ?? []).length, 0)
    } finally {
      globalTarget.addEventListener = originalAdd
      globalTarget.removeEventListener = originalRemove
    }
  })
})
