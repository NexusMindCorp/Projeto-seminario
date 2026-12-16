import type {
  BroadcastSceneEvent,
  SensoryAcMode,
  SensoryLightPattern,
} from '../types/broadcast.ts'
import type {
  GraphicsOverlayMode,
  MultimodalMode,
  OrchestrationPlan,
  OrchestrationProviderSource,
  OrchestrationRequest,
  SensoryCommandPayload,
  VideoLayoutMode,
} from '../types/orchestration.ts'
import { isReceiverProfileId, type PlatformCapabilities } from '../types/tv3.ts'

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/

const VALID_VIDEO_LAYOUTS = new Set<VideoLayoutMode>([
  'single_saving',
  'pip_hd',
  'multiview_uhd',
])

const VALID_GRAPHICS_MODES = new Set<GraphicsOverlayMode>([
  'compact_card',
  'expanded_tactical',
  'full_broadcast_hud',
])

const VALID_MULTIMODAL_MODES = new Set<MultimodalMode>([
  'remote_only',
  'voice',
  'voice_and_gesture',
])

const VALID_LIGHT_PATTERNS = new Set<SensoryLightPattern>([
  'steady',
  'pulse',
  'flash',
])

const VALID_AC_MODES = new Set<SensoryAcMode>(['eco', 'cool', 'boost'])

const VALID_SECONDARY_QUALITIES = new Set<'disabled' | 'hd' | 'uhd'>([
  'disabled',
  'hd',
  'uhd',
])

/**
 * JSON Schema estrito enviado ao Google Gemini (`responseJsonSchema`) e provedor
 * alternativo para garantir Structured Outputs aderentes ao contrato `OrchestrationPlan`.
 * `providerSource` e `latencyMs` são preenchidos exclusivamente pelo servidor.
 */
export const ORCHESTRATION_PLAN_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'videoLayout',
    'secondaryVideoEnabled',
    'secondaryVideoQuality',
    'graphicsMode',
    'multimodalMode',
    'aiHeadline',
    'aiTacticalNote',
    'enabledPieces',
    'blockedPieces',
    'sensoryModule',
    'reasoning',
  ],
  properties: {
    videoLayout: {
      type: 'string',
      enum: ['single_saving', 'pip_hd', 'multiview_uhd'],
      description:
        'Layout de vídeo escolhido ponderando capacidades físicas, memória volátil e intensidade da cena.',
    },
    secondaryVideoEnabled: {
      type: 'boolean',
      description:
        'Habilita o 2º player de vídeo apenas quando há players extras, secondaryCameraAvailable=true e o trade-off de memória/cena justifica.',
    },
    secondaryVideoQuality: {
      type: 'string',
      enum: ['disabled', 'hd', 'uhd'],
    },
    graphicsMode: {
      type: 'string',
      enum: ['compact_card', 'expanded_tactical', 'full_broadcast_hud'],
    },
    multimodalMode: {
      type: 'string',
      enum: ['remote_only', 'voice', 'voice_and_gesture'],
    },
    aiHeadline: {
      type: 'string',
      description:
        'Manchete curta em português (até 65 caracteres) gerada pela IA para o overlay da TV, adaptada à cena.',
    },
    aiTacticalNote: {
      type: 'string',
      description:
        'Síntese tática gerada pela IA em português (ultra-curta em compact_card; mais rica em expanded_tactical/full_broadcast_hud).',
    },
    enabledPieces: {
      type: 'array',
      items: { type: 'string' },
      minItems: 1,
      maxItems: 8,
    },
    blockedPieces: {
      type: 'array',
      items: { type: 'string' },
      maxItems: 8,
    },
    sensoryModule: {
      type: 'object',
      additionalProperties: false,
      required: [
        'enabled',
        'reason',
        'lightColorHex',
        'lightPattern',
        'lightIntensity',
        'targetTemperatureC',
        'acMode',
      ],
      properties: {
        enabled: { type: 'boolean' },
        reason: { type: 'string' },
        lightColorHex: {
          type: 'string',
          description: 'Cor RGB hexadecimal no formato #RRGGBB.',
        },
        lightPattern: {
          type: 'string',
          enum: ['steady', 'pulse', 'flash'],
        },
        lightIntensity: {
          type: 'number',
          minimum: 0,
          maximum: 100,
        },
        targetTemperatureC: {
          type: 'number',
          minimum: 16,
          maximum: 30,
        },
        acMode: {
          type: 'string',
          enum: ['eco', 'cool', 'boost'],
        },
      },
    },
    reasoning: {
      type: 'string',
      description:
        'Justificativa técnica curta em português (1 a 2 frases) relacionando hardware ABNT e cena ativa.',
    },
  },
} as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function limitarNumero(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback
  }
  return Math.min(max, Math.max(min, Math.round(value)))
}

function sanitizarCorHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim())) {
    return value.trim().toUpperCase()
  }
  return HEX_COLOR_PATTERN.test(fallback) ? fallback.toUpperCase() : '#38BDF8'
}

function sanitizarListaTextos(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) {
    return fallback
  }
  const cleaned = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 80))
    .filter((item) => item.length > 0)
    .slice(0, 8)

  return cleaned.length > 0 ? cleaned : fallback
}

function sanitizarTextoCurto(
  value: unknown,
  fallback: string,
  maxLength = 320,
): string {
  if (typeof value !== 'string') {
    return fallback
  }
  const trimmed = value.trim()
  if (!trimmed) {
    return fallback
  }
  return trimmed.slice(0, maxLength)
}

/**
 * Valida o payload recebido em `POST /api/orchestrate`.
 */
export function validarRequisicaoOrquestracao(
  raw: unknown,
): OrchestrationRequest | null {
  if (!isRecord(raw)) {
    return null
  }

  const { profileId, platformCapabilities, sceneEvent } = raw
  if (typeof profileId !== 'string' || !isReceiverProfileId(profileId)) {
    return null
  }

  if (!isRecord(platformCapabilities)) {
    return null
  }
  const caps = platformCapabilities
  if (
    typeof caps.receiverProfile !== 'string' ||
    typeof caps.availableVolatileMemory !== 'number' ||
    !Number.isFinite(caps.availableVolatileMemory) ||
    typeof caps.availableHDVideoPlayers !== 'number' ||
    typeof caps.availableUHD1VideoPlayers !== 'number' ||
    !Array.isArray(caps.displayLayers) ||
    !Array.isArray(caps.recognitionModules) ||
    !Array.isArray(caps.sensoryEffectTypes)
  ) {
    return null
  }

  if (!isRecord(sceneEvent)) {
    return null
  }
  const scene = sceneEvent
  if (
    typeof scene.id !== 'string' ||
    typeof scene.title !== 'string' ||
    typeof scene.eventType !== 'string' ||
    typeof scene.tacticalSummary !== 'string' ||
    typeof scene.secondaryCameraAvailable !== 'boolean' ||
    !isRecord(scene.editorialSensoryHint)
  ) {
    return null
  }

  return {
    profileId,
    platformCapabilities: caps as unknown as PlatformCapabilities,
    sceneEvent: scene as unknown as BroadcastSceneEvent,
  }
}

interface PhysicalHardwareCeilings {
  maxVideoLayout: VideoLayoutMode
  canUseSecondaryVideo: boolean
  maxSecondaryQuality: 'disabled' | 'hd' | 'uhd'
  maxMultimodalMode: MultimodalMode
  canUseSensory: boolean
}

interface FallbackPolicyCeilings extends PhysicalHardwareCeilings {
  maxGraphicsMode: GraphicsOverlayMode
}

/**
 * Limites estritamente físicos do hardware ABNT (sem cortes arbitrários de memória),
 * usados no pós-validador da LLM para impedir apenas alucinações fisicamente impossíveis.
 */
function derivarLimitesFisicosHardware(
  caps: PlatformCapabilities,
  scene: BroadcastSceneEvent,
): PhysicalHardwareCeilings {
  const hasVoice = caps.recognitionModules.includes('voiceRecognition')
  const hasGesture = caps.recognitionModules.includes('handPoseRecognition')
  const canUseSensory =
    caps.sensoryEffectTypes.includes('LightType') ||
    caps.sensoryEffectTypes.includes('TemperatureType')

  let maxVideoLayout: VideoLayoutMode = 'single_saving'
  let maxSecondaryQuality: 'disabled' | 'hd' | 'uhd' = 'disabled'

  if (caps.availableUHD1VideoPlayers >= 1) {
    maxVideoLayout = 'multiview_uhd'
    maxSecondaryQuality = scene.secondaryCameraAvailable ? 'uhd' : 'disabled'
  } else if (caps.availableHDVideoPlayers >= 1) {
    maxVideoLayout = 'pip_hd'
    maxSecondaryQuality = scene.secondaryCameraAvailable ? 'hd' : 'disabled'
  }

  let maxMultimodalMode: MultimodalMode = 'remote_only'
  if (hasVoice && hasGesture) {
    maxMultimodalMode = 'voice_and_gesture'
  } else if (hasVoice) {
    maxMultimodalMode = 'voice'
  }

  return {
    maxVideoLayout,
    canUseSecondaryVideo:
      maxVideoLayout !== 'single_saving' && scene.secondaryCameraAvailable,
    maxSecondaryQuality,
    maxMultimodalMode,
    canUseSensory,
  }
}

/**
 * Heurística determinística de memória (64 MB / 256 MB) usada EXCLUSIVAMENTE
 * na Camada 3 (`buildDeterministicPlan`) quando a LLM está offline/indisponível.
 */
function derivarPoliticaContingencia(
  caps: PlatformCapabilities,
  scene: BroadcastSceneEvent,
): FallbackPolicyCeilings {
  const physical = derivarLimitesFisicosHardware(caps, scene)

  let maxVideoLayout: VideoLayoutMode = 'single_saving'
  let maxSecondaryQuality: 'disabled' | 'hd' | 'uhd' = 'disabled'

  if (
    caps.availableVolatileMemory >= 256 &&
    physical.maxVideoLayout === 'multiview_uhd'
  ) {
    maxVideoLayout = 'multiview_uhd'
    maxSecondaryQuality = scene.secondaryCameraAvailable ? 'uhd' : 'disabled'
  } else if (
    caps.availableVolatileMemory >= 64 &&
    (physical.maxVideoLayout === 'pip_hd' ||
      physical.maxVideoLayout === 'multiview_uhd')
  ) {
    maxVideoLayout = 'pip_hd'
    maxSecondaryQuality = scene.secondaryCameraAvailable ? 'hd' : 'disabled'
  }

  let maxGraphicsMode: GraphicsOverlayMode = 'compact_card'
  if (caps.availableVolatileMemory >= 256) {
    maxGraphicsMode = 'full_broadcast_hud'
  } else if (caps.availableVolatileMemory >= 64) {
    maxGraphicsMode = 'expanded_tactical'
  }

  return {
    ...physical,
    maxVideoLayout,
    canUseSecondaryVideo:
      maxVideoLayout !== 'single_saving' && scene.secondaryCameraAvailable,
    maxSecondaryQuality,
    maxGraphicsMode,
  }
}

/**
 * Camada 3 de resiliência: motor determinístico instantâneo aderente à
 * Matriz Normativa ABNT NBR 25608:2025 / NBR 25609:2025.
 */
export function montarPlanoDeterministico(
  request: OrchestrationRequest,
  latencyMs = 1,
): OrchestrationPlan {
  const { platformCapabilities: caps, sceneEvent: scene } = request
  const ceilings = derivarPoliticaContingencia(caps, scene)
  const hint = scene.editorialSensoryHint

  const enabledPieces: string[] = ['Player Principal (Sinal Emissora)']
  const blockedPieces: string[] = []

  if (ceilings.maxVideoLayout === 'multiview_uhd') {
    if (ceilings.canUseSecondaryVideo) {
      enabledPieces.push('Multiview Split UHD (2º Player Sincronizado)')
    } else {
      blockedPieces.push('2º Player UHD (indisponível na vinheta/cena)')
    }
  } else if (ceilings.maxVideoLayout === 'pip_hd') {
    if (ceilings.canUseSecondaryVideo) {
      enabledPieces.push('Picture-in-Picture HD (2º Player)')
    } else {
      blockedPieces.push('PiP HD (câmera secundária indisponível na cena)')
    }
    blockedPieces.push('Multiview Split UHD (UHD1=0)')
  } else {
    blockedPieces.push('2º Player de Vídeo / PiP / Multiview (HD=0, UHD1=0)')
  }

  if (ceilings.maxGraphicsMode === 'full_broadcast_hud') {
    enabledPieces.push('HUD Broadcast Tático Completo')
  } else if (ceilings.maxGraphicsMode === 'expanded_tactical') {
    enabledPieces.push('Placar Tático Expandido')
    blockedPieces.push('HUD Broadcast Completo (memória moderada)')
  } else {
    enabledPieces.push('Card Tático Leve (Modo Econômico)')
    blockedPieces.push('Placar Expandido / HUD Completo (memória crítica)')
  }

  if (ceilings.maxMultimodalMode === 'voice_and_gesture') {
    enabledPieces.push('Módulo Multimodal: Voz + Gestos')
  } else if (ceilings.maxMultimodalMode === 'voice') {
    enabledPieces.push('Módulo Multimodal: Comando de Voz')
    blockedPieces.push('Reconhecimento de Gestos (handPoseRecognition ausente)')
  } else {
    enabledPieces.push('Interação Básica: Controle Remoto')
    blockedPieces.push('Comandos de Voz e Gestos (recognitionModules vazio)')
  }

  let sensoryModule: SensoryCommandPayload
  const criticalMemory = caps.availableVolatileMemory < 64
  if (ceilings.canUseSensory && !criticalMemory) {
    enabledPieces.push('Atuadores IoT da Sala (Luz RGB + Ar-Condicionado)')
    sensoryModule = {
      enabled: true,
      reason: `Receptor suporta ${caps.sensoryEffectTypes.join(', ')}; aplicando pista editorial "${scene.title}".`,
      lightColorHex: sanitizarCorHex(hint.lightColorHex, '#38BDF8'),
      lightPattern: VALID_LIGHT_PATTERNS.has(hint.lightPattern)
        ? hint.lightPattern
        : 'steady',
      lightIntensity: limitarNumero(hint.lightIntensity, 0, 100, 50),
      targetTemperatureC: limitarNumero(hint.targetTemperatureC, 16, 30, 22),
      acMode: VALID_AC_MODES.has(hint.acMode) ? hint.acMode : 'eco',
    }
  } else if (ceilings.canUseSensory && criticalMemory) {
    blockedPieces.push(
      `Efeitos Sensoriais IoT (suspensos por memória crítica: ${caps.availableVolatileMemory} MB)`,
    )
    sensoryModule = {
      enabled: false,
      reason: `Memória volátil crítica (${caps.availableVolatileMemory} MB < 64 MB): efeitos sensoriais IoT suspensos temporariamente para estabilidade do receptor.`,
      lightColorHex: '#334155',
      lightPattern: 'steady',
      lightIntensity: 0,
      targetTemperatureC: 23,
      acMode: 'eco',
    }
  } else {
    blockedPieces.push('Efeitos Sensoriais IoT (sensoryEffectTypes vazio)')
    sensoryModule = {
      enabled: false,
      reason:
        'Receptor sem suporte normativo em sensoryEffectTypes; atuadores externos mantidos em standby.',
      lightColorHex: '#334155',
      lightPattern: 'steady',
      lightIntensity: 0,
      targetTemperatureC: 23,
      acMode: 'eco',
    }
  }

  const reasoningByLayout: Record<VideoLayoutMode, string> = {
    single_saving: `Receptor ${caps.receiverProfile} com memória volátil restrita (${caps.availableVolatileMemory} MB) e 0 players extras: acoplado stream único econômico com card tático leve e controle remoto para a cena "${scene.title}".`,
    pip_hd: `Receptor ${caps.receiverProfile} (${caps.availableVolatileMemory} MB, HD=${caps.availableHDVideoPlayers}): acoplado ${ceilings.canUseSecondaryVideo ? 'PiP HD sincronizado' : 'stream único (sem câmera extra nesta cena)'}, placar expandido e módulo de voz; IoT bloqueado por ausência de sensoryEffectTypes.`,
    multiview_uhd: `Receptor ${caps.receiverProfile} (${caps.availableVolatileMemory} MB, UHD1=${caps.availableUHD1VideoPlayers}): acoplado ${ceilings.canUseSecondaryVideo ? 'Multiview Split UHD sincronizado' : 'quadro principal UHD'}, HUD completo, voz + gestos e despacho sensorial IoT para "${scene.title}".`,
  }

  return {
    videoLayout: ceilings.maxVideoLayout,
    secondaryVideoEnabled: ceilings.canUseSecondaryVideo,
    secondaryVideoQuality: ceilings.maxSecondaryQuality,
    graphicsMode: ceilings.maxGraphicsMode,
    multimodalMode: ceilings.maxMultimodalMode,
    aiHeadline: scene.title.slice(0, 65),
    aiTacticalNote: scene.tacticalSummary,
    enabledPieces,
    blockedPieces,
    sensoryModule,
    reasoning: reasoningByLayout[ceilings.maxVideoLayout],
    providerSource: 'deterministic_fallback',
    latencyMs: Math.max(0, Math.round(latencyMs)),
  }
}

const VIDEO_LAYOUT_RANK: Record<VideoLayoutMode, number> = {
  single_saving: 0,
  pip_hd: 1,
  multiview_uhd: 2,
}

const MULTIMODAL_MODE_RANK: Record<MultimodalMode, number> = {
  remote_only: 0,
  voice: 1,
  voice_and_gesture: 2,
}

/**
 * Sanitiza o JSON produzido pela LLM (Camada 1 ou 2) e impõe estritamente os
 * limites FÍSICOS de `platformCapabilities` (sem sobrescrever decisões de
 * trade-off de memória ou gráficos tomadas pela IA).
 */
export function sanitizarEAplicarLimitesHardware(
  candidate: unknown,
  request: OrchestrationRequest,
  providerSource: OrchestrationProviderSource,
  latencyMs: number,
): OrchestrationPlan {
  const baseline = montarPlanoDeterministico(request, latencyMs)
  if (!isRecord(candidate)) {
    return baseline
  }

  const physical = derivarLimitesFisicosHardware(
    request.platformCapabilities,
    request.sceneEvent,
  )

  const rawLayout = candidate.videoLayout
  let videoLayout: VideoLayoutMode =
    typeof rawLayout === 'string' &&
    VALID_VIDEO_LAYOUTS.has(rawLayout as VideoLayoutMode)
      ? (rawLayout as VideoLayoutMode)
      : baseline.videoLayout

  if (VIDEO_LAYOUT_RANK[videoLayout] > VIDEO_LAYOUT_RANK[physical.maxVideoLayout]) {
    videoLayout = physical.maxVideoLayout
  }

  const secondaryVideoEnabled =
    physical.canUseSecondaryVideo && videoLayout !== 'single_saving'

  const rawQuality = candidate.secondaryVideoQuality
  let secondaryVideoQuality: 'disabled' | 'hd' | 'uhd' =
    typeof rawQuality === 'string' &&
    VALID_SECONDARY_QUALITIES.has(rawQuality as 'disabled' | 'hd' | 'uhd')
      ? (rawQuality as 'disabled' | 'hd' | 'uhd')
      : baseline.secondaryVideoQuality

  if (!secondaryVideoEnabled) {
    secondaryVideoQuality = 'disabled'
  } else if (
    secondaryVideoQuality === 'uhd' &&
    physical.maxSecondaryQuality !== 'uhd'
  ) {
    secondaryVideoQuality = physical.maxSecondaryQuality
  } else if (secondaryVideoQuality === 'disabled') {
    secondaryVideoQuality = physical.maxSecondaryQuality
  }

  const rawGraphics = candidate.graphicsMode
  const graphicsMode: GraphicsOverlayMode =
    typeof rawGraphics === 'string' &&
    VALID_GRAPHICS_MODES.has(rawGraphics as GraphicsOverlayMode)
      ? (rawGraphics as GraphicsOverlayMode)
      : baseline.graphicsMode

  const rawMultimodal = candidate.multimodalMode
  let multimodalMode: MultimodalMode =
    typeof rawMultimodal === 'string' &&
    VALID_MULTIMODAL_MODES.has(rawMultimodal as MultimodalMode)
      ? (rawMultimodal as MultimodalMode)
      : baseline.multimodalMode

  if (
    MULTIMODAL_MODE_RANK[multimodalMode] >
    MULTIMODAL_MODE_RANK[physical.maxMultimodalMode]
  ) {
    multimodalMode = physical.maxMultimodalMode
  }

  const rawSensory = isRecord(candidate.sensoryModule)
    ? candidate.sensoryModule
    : null

  const sensoryModule: SensoryCommandPayload = physical.canUseSensory
    ? {
        enabled:
          typeof rawSensory?.enabled === 'boolean'
            ? rawSensory.enabled
            : baseline.sensoryModule.enabled,
        reason: sanitizarTextoCurto(
          rawSensory?.reason,
          baseline.sensoryModule.reason,
          200,
        ),
        lightColorHex: sanitizarCorHex(
          rawSensory?.lightColorHex,
          baseline.sensoryModule.lightColorHex,
        ),
        lightPattern:
          typeof rawSensory?.lightPattern === 'string' &&
          VALID_LIGHT_PATTERNS.has(rawSensory.lightPattern as SensoryLightPattern)
            ? (rawSensory.lightPattern as SensoryLightPattern)
            : baseline.sensoryModule.lightPattern,
        lightIntensity: limitarNumero(
          rawSensory?.lightIntensity,
          0,
          100,
          baseline.sensoryModule.lightIntensity,
        ),
        targetTemperatureC: limitarNumero(
          rawSensory?.targetTemperatureC,
          16,
          30,
          baseline.sensoryModule.targetTemperatureC,
        ),
        acMode:
          typeof rawSensory?.acMode === 'string' &&
          VALID_AC_MODES.has(rawSensory.acMode as SensoryAcMode)
            ? (rawSensory.acMode as SensoryAcMode)
            : baseline.sensoryModule.acMode,
      }
    : baseline.sensoryModule

  return {
    videoLayout,
    secondaryVideoEnabled,
    secondaryVideoQuality,
    graphicsMode,
    multimodalMode,
    aiHeadline: sanitizarTextoCurto(candidate.aiHeadline, baseline.aiHeadline, 80),
    aiTacticalNote: sanitizarTextoCurto(
      candidate.aiTacticalNote,
      baseline.aiTacticalNote,
      220,
    ),
    enabledPieces: sanitizarListaTextos(
      candidate.enabledPieces,
      baseline.enabledPieces,
    ),
    blockedPieces: sanitizarListaTextos(
      candidate.blockedPieces,
      baseline.blockedPieces,
    ),
    sensoryModule,
    reasoning: sanitizarTextoCurto(candidate.reasoning, baseline.reasoning, 340),
    providerSource,
    latencyMs: Math.max(0, Math.round(latencyMs)),
  }
}

/**
 * Monta o prompt semântico para o Gemini raciocinar autonomamente sobre
 * trade-offs de hardware ABNT NBR 25608:2025 e conteúdo editorial ao vivo,
 * SEM enviar cores/temperaturas pré-programadas pela emissora.
 */
export function montarPromptOrquestracao(request: OrchestrationRequest): {
  systemInstruction: string
  userPrompt: string
} {
  const { platformCapabilities: caps, sceneEvent: scene } = request

  const systemInstruction = [
    'Você é o Agente Orquestrador Autônomo do AdaptiveDTV+ AI para receptores TV 3.0 (ABNT NBR 25608:2025 e NBR 25609:2025).',
    'Seu papel é equilibrar imersão audiovisual/sensorial com estabilidade operacional, selecionando peças pré-homologadas e sintetizando a experiência a partir do conteúdo ao vivo.',
    'Restrições físicas invioláveis do hardware:',
    '- Nunca ative 2º player se availableHDVideoPlayers == 0 e availableUHD1VideoPlayers == 0, ou se scene.secondaryCameraAvailable == false.',
    '- Nunca escolha multiview_uhd se availableUHD1VideoPlayers == 0.',
    '- Nunca escolha multimodalMode acima dos módulos presentes em recognitionModules.',
    '- Nunca habilite sensoryModule.enabled=true se sensoryEffectTypes não incluir LightType ou TemperatureType.',
    'Autonomia de decisão esperada (equilíbrio entre estabilidade ABNT e imersão):',
    '- PRIORIDADE 1 (Estabilidade): se availableVolatileMemoryMB < 64 (memória crítica), proteja o receptor contra travamento escolhendo videoLayout="single_saving", secondaryVideoEnabled=false, graphicsMode="compact_card" e sensoryModule.enabled=false (suspenda LEDs/ar-condicionado em standby), mesmo durante um gol.',
    '- PRIORIDADE 2 (Equilíbrio): com availableVolatileMemoryMB entre 64 e 200, equilibre recursos usando pip_hd + expanded_tactical (ou single_saving em cenas calmas). Acima de 200 MB com UHD1 disponível, libere multiview_uhd + full_broadcast_hud em cenas intensas.',
    '- Em cenas com eventType="goal_climax" ou "replay_analysis" onde scene.secondaryCameraAvailable == true e availableVolatileMemoryMB >= 64: sempre ative a 2ª câmera (secondaryVideoEnabled=true) usando pip_hd (quando UHD1=0 ou RAM < 200 MB) ou multiview_uhd (quando UHD1>=1 e RAM >= 200 MB); um receptor com HD=1 reproduz normalmente um fluxo secundário de replay.',
    '- Quando sensoryEffectTypes permitir, SINTETIZE autonomamente lightColorHex (#RRGGBB vivo — evite #000000 ou #FFFFFF), lightPattern (steady|pulse|flash), lightIntensity (0-100), targetTemperatureC (16-30) e acMode (eco|cool|boost) variando claramente a atmosfera entre fases do jogo (jogo normal calmo/neutro em "steady", ataque/pressão "attack_buildup" em vermelho firme "#EF4444" ou "#DC2626" com "steady", clímax de gol "goal_climax" vibrante com "flash" pulsando na cor do gol e resfriamento intenso, replay em tom frio analítico "steady" e encerramento comemorativo), sem programação prévia da emissora.',
    '- Gere aiHeadline e aiTacticalNote originais em português adaptados à densidade de graphicsMode.',
    '- Responda exclusivamente JSON válido conforme o schema, com reasoning objetivo em português (1 a 2 frases) explicando o trade-off decidido.',
  ].join('\n')

  // Intencionalmente NÃO enviamos editorialSensoryHint para que a IA sintetize os efeitos sem cola pré-programada
  const compactContext = {
    profileId: request.profileId,
    hardware: {
      receiverProfile: caps.receiverProfile,
      availableVolatileMemoryMB: caps.availableVolatileMemory,
      availableHDVideoPlayers: caps.availableHDVideoPlayers,
      availableUHD1VideoPlayers: caps.availableUHD1VideoPlayers,
      recognitionModules: caps.recognitionModules,
      sensoryEffectTypes: caps.sensoryEffectTypes,
      displayLayers: caps.displayLayers,
    },
    scene: {
      id: scene.id,
      title: scene.title,
      teamFocus: scene.teamFocus,
      eventType: scene.eventType,
      intensityLevel: scene.intensityLevel,
      tacticalSummary: scene.tacticalSummary,
      keyMetrics: scene.keyMetrics,
      secondaryCameraAvailable: scene.secondaryCameraAvailable,
      secondaryLabel: scene.secondaryLabel,
    },
  }

  return {
    systemInstruction,
    userPrompt: `Orquestre autonomamente o OrchestrationPlan para o contexto JSON abaixo:\n${JSON.stringify(compactContext)}`,
  }
}
