import type { BroadcastSceneEvent } from '../types/broadcast.ts'
import type {
  OrchestrationPlan,
  SensoryBusMessage,
} from '../types/orchestration.ts'
import { isReceiverProfileId, type ReceiverProfileId } from '../types/tv3.ts'

export const SENSORY_BUS_CHANNEL_NAME = 'tv3-sensory-bus'
const LATEST_STATE_STORAGE_KEY = 'tv3-sensory-bus:latest'
const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function ehMensagemBarramentoSensorial(
  value: unknown,
): value is SensoryBusMessage {
  if (!isRecord(value)) {
    return false
  }
  if (value.type !== 'SENSORY_UPDATE' && value.type !== 'SENSORY_STANDBY') {
    return false
  }
  if (
    typeof value.timestampIso !== 'string' ||
    typeof value.profileId !== 'string' ||
    !isReceiverProfileId(value.profileId) ||
    typeof value.sceneId !== 'string' ||
    typeof value.sceneTitle !== 'string' ||
    typeof value.providerSource !== 'string' ||
    !isRecord(value.payload)
  ) {
    return false
  }

  const p = value.payload
  return (
    typeof p.enabled === 'boolean' &&
    typeof p.reason === 'string' &&
    typeof p.lightColorHex === 'string' &&
    HEX_COLOR_PATTERN.test(p.lightColorHex) &&
    (p.lightPattern === 'steady' ||
      p.lightPattern === 'pulse' ||
      p.lightPattern === 'flash') &&
    typeof p.lightIntensity === 'number' &&
    p.lightIntensity >= 0 &&
    p.lightIntensity <= 100 &&
    typeof p.targetTemperatureC === 'number' &&
    p.targetTemperatureC >= 16 &&
    p.targetTemperatureC <= 30 &&
    (p.acMode === 'eco' || p.acMode === 'cool' || p.acMode === 'boost')
  )
}

export function montarMensagemSensorial(
  profileId: ReceiverProfileId,
  scene: BroadcastSceneEvent,
  plan: OrchestrationPlan,
): SensoryBusMessage {
  return {
    type: plan.sensoryModule.enabled ? 'SENSORY_UPDATE' : 'SENSORY_STANDBY',
    timestampIso: new Date().toISOString(),
    profileId,
    sceneId: scene.id,
    sceneTitle: scene.title,
    providerSource: plan.providerSource,
    payload: {
      ...plan.sensoryModule,
      lightColorHex: HEX_COLOR_PATTERN.test(plan.sensoryModule.lightColorHex)
        ? plan.sensoryModule.lightColorHex.toUpperCase()
        : '#334155',
    },
  }
}

interface BrowserStorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function obterLocalStorage(): BrowserStorageLike | null {
  const candidate = (globalThis as { localStorage?: BrowserStorageLike })
    .localStorage
  return candidate ?? null
}

export function suportaBroadcastChannel(): boolean {
  return typeof globalThis.BroadcastChannel !== 'undefined'
}

/**
 * Publica o estado sensorial (ativo ou standby) no barramento desacoplado
 * `BroadcastChannel('tv3-sensory-bus')` para a janela externa `/?view=iot`.
 */
export function publicarMensagemSensorial(message: SensoryBusMessage): boolean {
  const storage = obterLocalStorage()
  if (storage) {
    try {
      storage.setItem(LATEST_STATE_STORAGE_KEY, JSON.stringify(message))
    } catch {
      // Armazenamento opcional indisponível em contextos restritos
    }
  }

  if (!suportaBroadcastChannel()) {
    return false
  }

  const channel = new globalThis.BroadcastChannel(SENSORY_BUS_CHANNEL_NAME)
  try {
    channel.postMessage(message)
    return true
  } finally {
    channel.close()
  }
}

/**
 * Lê o último snapshot válido publicado pelo receptor (útil quando `/?view=iot`
 * é aberta após a primeira orquestração da janela principal).
 */
export function lerUltimaMensagemSensorial(): SensoryBusMessage | null {
  const storage = obterLocalStorage()
  if (!storage) {
    return null
  }
  try {
    const raw = storage.getItem(LATEST_STATE_STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed: unknown = JSON.parse(raw)
    return ehMensagemBarramentoSensorial(parsed) ? parsed : null
  } catch {
    return null
  }
}

interface GlobalEventTargetLike {
  addEventListener?: (type: string, listener: (event: unknown) => void) => void
  removeEventListener?: (
    type: string,
    listener: (event: unknown) => void,
  ) => void
}

/**
 * Inscreve um ouvinte validado no barramento `BroadcastChannel('tv3-sensory-bus')`
 * e também no evento `storage` como camada complementar de resiliência entre janelas.
 * Retorna a função de limpeza para desmontagem no React.
 */
export function assinarBarramentoSensorial(
  onMessage: (message: SensoryBusMessage) => void,
): () => void {
  const cleanups: Array<() => void> = []

  if (suportaBroadcastChannel()) {
    const channel = new globalThis.BroadcastChannel(SENSORY_BUS_CHANNEL_NAME)
    channel.onmessage = (event: { data: unknown }) => {
      if (ehMensagemBarramentoSensorial(event.data)) {
        onMessage(event.data)
      }
    }
    cleanups.push(() => {
      channel.close()
    })
  }

  const eventTarget = globalThis as unknown as GlobalEventTargetLike
  if (
    typeof eventTarget.addEventListener === 'function' &&
    typeof eventTarget.removeEventListener === 'function'
  ) {
    const addListener = eventTarget.addEventListener.bind(globalThis)
    const removeListener = eventTarget.removeEventListener.bind(globalThis)
    const handleStorage = (event: unknown) => {
      if (!isRecord(event)) {
        return
      }
      if (
        event.key !== LATEST_STATE_STORAGE_KEY ||
        typeof event.newValue !== 'string' ||
        !event.newValue
      ) {
        return
      }
      try {
        const parsed: unknown = JSON.parse(event.newValue)
        if (ehMensagemBarramentoSensorial(parsed)) {
          onMessage(parsed)
        }
      } catch {
        // Ignora payload malformado no armazenamento local
      }
    }
    addListener('storage', handleStorage)
    cleanups.push(() => {
      removeListener('storage', handleStorage)
    })
  }

  return () => {
    for (const cleanup of cleanups) {
      cleanup()
    }
  }
}
