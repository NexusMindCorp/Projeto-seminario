import type {
  BroadcastSceneEvent,
  SensoryAcMode,
  SensoryLightPattern,
} from './broadcast.ts'
import type { PlatformCapabilities, ReceiverProfileId } from './tv3.ts'

/**
 * Contratos modulares do "quebra-cabeça" de orquestração por IA.
 * A IA seleciona peças pré-homologadas da aplicação compatíveis com o receptor.
 */

export type VideoLayoutMode = 'single_saving' | 'pip_hd' | 'multiview_uhd'

export type GraphicsOverlayMode =
  | 'compact_card'
  | 'expanded_tactical'
  | 'full_broadcast_hud'

export type MultimodalMode = 'remote_only' | 'voice' | 'voice_and_gesture'

export type OrchestrationProviderSource =
  | 'gemini_live'
  | 'alt_llm'
  | 'deterministic_fallback'

export interface SensoryCommandPayload {
  enabled: boolean
  reason: string
  lightColorHex: string
  lightPattern: SensoryLightPattern
  lightIntensity: number
  targetTemperatureC: number
  acMode: SensoryAcMode
}

export interface OrchestrationPlan {
  videoLayout: VideoLayoutMode
  secondaryVideoEnabled: boolean
  secondaryVideoQuality: 'disabled' | 'hd' | 'uhd'
  graphicsMode: GraphicsOverlayMode
  multimodalMode: MultimodalMode
  aiHeadline: string
  aiTacticalNote: string
  enabledPieces: string[]
  blockedPieces: string[]
  sensoryModule: SensoryCommandPayload
  reasoning: string
  providerSource: OrchestrationProviderSource
  latencyMs: number
}

export interface OrchestrationRequest {
  profileId: ReceiverProfileId
  platformCapabilities: PlatformCapabilities
  sceneEvent: BroadcastSceneEvent
}

export interface SensoryBusMessage {
  type: 'SENSORY_UPDATE' | 'SENSORY_STANDBY'
  timestampIso: string
  profileId: ReceiverProfileId
  sceneId: string
  sceneTitle: string
  providerSource: OrchestrationProviderSource
  payload: SensoryCommandPayload
}
