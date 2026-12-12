import type {
  PlatformCapabilities,
  PlatformCapabilitiesResponse,
  ReceiverProfileId,
  Tv3ApiErrorResponse,
} from '../types/tv3.ts'

const CAPABILITIES_BASE_PATH = '/tv3/platform-capabilities'

export interface FetchPlatformCapabilitiesOptions {
  simulateVersionError?: boolean
  signal?: AbortSignal
}

export class Tv3CapabilitiesRequestError extends Error {
  readonly status: number
  readonly code: number

  constructor(message: string, status: number, code: number) {
    super(message)
    this.name = 'Tv3CapabilitiesRequestError'
    this.status = status
    this.code = code
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isPlatformCapabilities(value: unknown): value is PlatformCapabilities {
  if (!isRecord(value)) {
    return false
  }
  return (
    typeof value.receiverProfile === 'string' &&
    typeof value.availableVolatileMemory === 'number' &&
    Array.isArray(value.displayLayers) &&
    Array.isArray(value.recognitionModules) &&
    Array.isArray(value.sensoryEffectTypes)
  )
}

function parseApiError(payload: unknown): Tv3ApiErrorResponse | null {
  if (!isRecord(payload) || !isRecord(payload.error)) {
    return null
  }
  const { code, description } = payload.error
  if (typeof code === 'number' && typeof description === 'string') {
    return { error: { code, description } }
  }
  return null
}

/**
 * Consulta o endpoint normativo `GET /tv3/platform-capabilities` (ABNT NBR 25608:2025 v2.0)
 * com validação estrita do payload recebido.
 */
export async function fetchPlatformCapabilities(
  profileId: ReceiverProfileId,
  options: FetchPlatformCapabilitiesOptions = {},
): Promise<PlatformCapabilitiesResponse> {
  const params = new URLSearchParams({ profile: profileId })
  const headers: Record<string, string> = {}

  if (options.simulateVersionError) {
    params.set('simulateError', '107')
  } else {
    headers['Accept-Version'] = '2.0'
  }

  const response = await fetch(`${CAPABILITIES_BASE_PATH}?${params.toString()}`, {
    method: 'GET',
    headers,
    signal: options.signal,
  })

  const rawBody: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const parsedError = parseApiError(rawBody)
    if (parsedError) {
      throw new Tv3CapabilitiesRequestError(
        parsedError.error.description,
        response.status,
        parsedError.error.code,
      )
    }
    throw new Tv3CapabilitiesRequestError(
      `Falha ao consultar capacidades do receptor (HTTP ${response.status}).`,
      response.status,
      response.status,
    )
  }

  if (
    !isRecord(rawBody) ||
    !isPlatformCapabilities(rawBody.platformCapabilities)
  ) {
    throw new Tv3CapabilitiesRequestError(
      'Resposta inválida do serviço TV 3.0 Platform Capabilities.',
      502,
      502,
    )
  }

  return {
    platformCapabilities: rawBody.platformCapabilities,
  }
}
