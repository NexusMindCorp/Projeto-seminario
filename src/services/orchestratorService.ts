import type {
  OrchestrationPlan,
  OrchestrationRequest,
} from '../types/orchestration.ts'

const ORCHESTRATE_PATH = '/api/orchestrate'

export interface RequestOrchestrationOptions {
  forceFallback?: boolean
  signal?: AbortSignal
}

export class ErroRequisicaoOrquestrador extends Error {
  readonly status: number
  readonly code: number

  constructor(message: string, status: number, code: number) {
    super(message)
    this.name = 'ErroRequisicaoOrquestrador'
    this.status = status
    this.code = code
  }
}

function ehObjetoRegistro(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function ehPlanoOrquestracao(value: unknown): value is OrchestrationPlan {
  if (!ehObjetoRegistro(value)) {
    return false
  }
  return (
    typeof value.videoLayout === 'string' &&
    typeof value.secondaryVideoEnabled === 'boolean' &&
    typeof value.secondaryVideoQuality === 'string' &&
    typeof value.graphicsMode === 'string' &&
    typeof value.multimodalMode === 'string' &&
    typeof value.aiHeadline === 'string' &&
    typeof value.aiTacticalNote === 'string' &&
    Array.isArray(value.enabledPieces) &&
    Array.isArray(value.blockedPieces) &&
    ehObjetoRegistro(value.sensoryModule) &&
    typeof value.reasoning === 'string' &&
    typeof value.providerSource === 'string' &&
    typeof value.latencyMs === 'number'
  )
}

/**
 * Cliente HTTP desacoplado que envia o perfil do receptor + evento da emissora
 * para `POST /api/orchestrate` e valida o `OrchestrationPlan` retornado.
 */
export async function solicitarPlanoOrquestracao(
  request: OrchestrationRequest,
  options: RequestOrchestrationOptions = {},
): Promise<OrchestrationPlan> {
  const url = options.forceFallback
    ? `${ORCHESTRATE_PATH}?forceFallback=true`
    : ORCHESTRATE_PATH

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
    signal: options.signal,
  })

  const rawBody: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    if (
      ehObjetoRegistro(rawBody) &&
      ehObjetoRegistro(rawBody.error) &&
      typeof rawBody.error.code === 'number' &&
      typeof rawBody.error.description === 'string'
    ) {
      throw new ErroRequisicaoOrquestrador(
        rawBody.error.description,
        response.status,
        rawBody.error.code,
      )
    }

    throw new ErroRequisicaoOrquestrador(
      `Falha ao executar orquestração da IA (HTTP ${response.status}).`,
      response.status,
      response.status,
    )
  }

  if (!ehPlanoOrquestracao(rawBody)) {
    throw new ErroRequisicaoOrquestrador(
      'Resposta inválida do serviço de orquestração AdaptiveDTV+ AI.',
      502,
      502,
    )
  }

  return rawBody
}
