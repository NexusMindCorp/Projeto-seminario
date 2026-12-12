import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { RECEIVER_PRESETS } from '../data/receiver-presets.ts'
import {
  isReceiverProfileId,
  type PlatformCapabilitiesResponse,
  type Tv3ApiErrorResponse,
} from '../types/tv3.ts'

const CAPABILITIES_ENDPOINT = '/tv3/platform-capabilities'
const REQUIRED_ACCEPT_VERSION = '2.0'

function sendJson(
  res: ServerResponse,
  statusCode: number,
  body: PlatformCapabilitiesResponse | Tv3ApiErrorResponse,
): void {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export function tv3CapabilitiesMiddleware(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): void {
  if (!req.url) {
    next()
    return
  }

  const parsedUrl = new URL(req.url, 'http://localhost')
  if (parsedUrl.pathname !== CAPABILITIES_ENDPOINT) {
    next()
    return
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, {
      error: {
        code: 405,
        description: 'Método não permitido. Utilize GET /tv3/platform-capabilities.',
      },
    })
    return
  }

  const acceptVersionHeader = req.headers['accept-version']
  const acceptVersion = Array.isArray(acceptVersionHeader)
    ? acceptVersionHeader[0]
    : acceptVersionHeader
  const simulateError = parsedUrl.searchParams.get('simulateError')

  if (acceptVersion !== REQUIRED_ACCEPT_VERSION || simulateError === '107') {
    sendJson(res, 404, {
      error: {
        code: 107,
        description:
          'API tv3ws-platform-capabilities v2.0 não encontrada ou cabeçalho Accept-Version: 2.0 ausente/inválido.',
      },
    })
    return
  }

  const requestedProfile = parsedUrl.searchParams.get('profile') ?? 'limited'
  if (!isReceiverProfileId(requestedProfile)) {
    sendJson(res, 400, {
      error: {
        code: 400,
        description:
          'Parâmetro profile inválido. Valores aceitos: limited, medium, advanced.',
      },
    })
    return
  }

  sendJson(res, 200, {
    platformCapabilities: RECEIVER_PRESETS[requestedProfile],
  })
}

/**
 * Plugin Vite local que emula o endpoint normativo TV 3.0 WebServices
 * (`GET /tv3/platform-capabilities`) no mesmo processo do servidor de desenvolvimento.
 */
export function tv3MockPlugin(): Plugin {
  return {
    name: 'tv3-platform-capabilities-mock',
    configureServer(server) {
      server.middlewares.use(tv3CapabilitiesMiddleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(tv3CapabilitiesMiddleware)
    },
  }
}
