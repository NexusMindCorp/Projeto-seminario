/**
 * Contratos tipados para o manifesto de mídia e banco semântico de metadados
 * temporais transmitidos pela emissora.
 */

export interface BroadcastVideoSource {
  id: string
  label: string
  src: string
  resolution: string
  codec: string
  durationSec: number
  isFallback?: boolean
}

export type BroadcastSceneEventType =
  | 'normal_play'
  | 'attack_buildup'
  | 'goal_climax'
  | 'replay_analysis'
  | 'match_summary'

export type SensoryLightPattern = 'steady' | 'pulse' | 'flash'

export type SensoryAcMode = 'eco' | 'cool' | 'boost'

/** Pista editorial enviada pela emissora sem impor o hardware final do receptor. */
export interface EditorialSensoryHint {
  lightColorHex: string
  lightPattern: SensoryLightPattern
  lightIntensity: number
  targetTemperatureC: number
  acMode: SensoryAcMode
  description: string
}

export interface SceneKeyMetrics {
  possessionHint: string
  xgDelta: string
  momentum: string
}

export interface ReplayAngleSegment {
  label: string
  startSec: number
}

export interface BroadcastSceneEvent {
  id: string
  startTimeSec: number
  endTimeSec: number
  title: string
  teamFocus: string
  eventType: BroadcastSceneEventType
  intensityLevel: 'low' | 'medium' | 'high'
  tacticalSummary: string
  keyMetrics: SceneKeyMetrics
  secondaryCameraAvailable: boolean
  secondaryVideoSrc?: string
  secondaryClipDurationSec?: number
  secondaryAngles?: ReplayAngleSegment[]
  secondaryOffsetSec: number
  secondaryLabel: string
  editorialSensoryHint: EditorialSensoryHint
}

export interface BroadcastQuickJump {
  id: string
  label: string
  timeSec: number
  sceneId: string
}

export interface MatchStatRow {
  label: string
  homeValue: string
  awayValue: string
}

export interface PlayerPerformanceNote {
  player: string
  rating: string
  note: string
}

export interface PostMatchAiReview {
  headline: string
  summary: string
  highlights: string[]
  topPerformers: PlayerPerformanceNote[]
}

export interface FinalMatchSummary {
  homeTeam: string
  awayTeam: string
  homeScore: number
  awayScore: number
  venueDate: string
  goalsSummary: string
  stats: MatchStatRow[]
  aiMatchReview: PostMatchAiReview
}

export interface BroadcastManifest {
  matchTitle: string
  competition: string
  primaryVideo: BroadcastVideoSource
  fallbackVideo: BroadcastVideoSource
  quickJumps: BroadcastQuickJump[]
  scenes: BroadcastSceneEvent[]
  finalMatchSummary: FinalMatchSummary
}
