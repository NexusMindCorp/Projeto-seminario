import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getBroadcastManifest,
  resolveSceneAtTime,
} from '../services/broadcastMetadataService.ts'
import {
  ErroRequisicaoOrquestrador,
  solicitarPlanoOrquestracao,
} from '../services/orchestratorService.ts'
import {
  montarMensagemSensorial,
  publicarMensagemSensorial,
} from '../services/sensoryBusService.ts'
import {
  fetchPlatformCapabilities,
  Tv3CapabilitiesRequestError,
} from '../services/tv3CapabilitiesService.ts'
import type { BroadcastSceneEvent } from '../types/broadcast.ts'
import type {
  OrchestrationPlan,
  OrchestrationProviderSource,
  VideoLayoutMode,
} from '../types/orchestration.ts'
import type { PlatformCapabilities, ReceiverProfileId } from '../types/tv3.ts'

export interface OrchestrationLogEntry {
  id: string
  timestampIso: string
  profileId: ReceiverProfileId
  sceneId: string
  sceneTitle: string
  providerSource: OrchestrationProviderSource
  latencyMs: number
  videoLayout: VideoLayoutMode
  sensoryEnabled: boolean
}

export interface MultimodalActionFeedback {
  command: string
  channel: 'remote' | 'voice' | 'gesture'
  timestampIso: string
}

export function useTransmissaoAdaptativa() {
  const manifest = useMemo(() => getBroadcastManifest(), [])
  const primaryVideoRef = useRef<HTMLVideoElement | null>(null)

  const [profileId, setProfileId] = useState<ReceiverProfileId>('limited')
  const [capabilities, setCapabilities] = useState<PlatformCapabilities | null>(
    null,
  )
  const [capabilitiesStatus, setCapabilitiesStatus] = useState<
    'loading' | 'ready' | 'error'
  >('loading')
  const [capabilitiesError, setCapabilitiesError] = useState<string | null>(
    null,
  )
  const [simulateVersionError, setSimulateVersionError] = useState(false)
  const [capabilitiesReloadTick, setCapabilitiesReloadTick] = useState(0)

  const [currentTimeSec, setCurrentTimeSec] = useState(0)
  const [durationSec, setDurationSec] = useState(
    manifest.primaryVideo.durationSec,
  )
  const [isPlaying, setIsPlaying] = useState(false)

  const [forceFallback, setForceFallback] = useState(false)
  const [memoryOverrideMb, setMemoryOverrideMb] = useState<number | null>(null)
  const [debouncedMemoryMb, setDebouncedMemoryMb] = useState<number | null>(
    null,
  )
  const [plan, setPlan] = useState<OrchestrationPlan | null>(null)
  const [orchestrationStatus, setOrchestrationStatus] = useState<
    'loading' | 'ready' | 'error'
  >('loading')
  const [orchestrationError, setOrchestrationError] = useState<string | null>(
    null,
  )
  const [orchestrationReloadTick, setOrchestrationReloadTick] = useState(0)
  const [history, setHistory] = useState<OrchestrationLogEntry[]>([])

  const [swappedAngles, setSwappedAngles] = useState(false)
  const [lastMultimodalAction, setLastMultimodalAction] =
    useState<MultimodalActionFeedback | null>(null)

  const activeScene: BroadcastSceneEvent = useMemo(
    () => resolveSceneAtTime(currentTimeSec, manifest),
    [currentTimeSec, manifest],
  )

  // Debounce leve para o slider de memória não disparar flooding na API do Gemini
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedMemoryMb(memoryOverrideMb)
    }, 350)
    return () => clearTimeout(timer)
  }, [memoryOverrideMb])

  const effectiveCapabilities: PlatformCapabilities | null = useMemo(() => {
    if (!capabilities) {
      return null
    }
    if (debouncedMemoryMb === null) {
      return capabilities
    }
    return {
      ...capabilities,
      availableVolatileMemory: debouncedMemoryMb,
    }
  }, [capabilities, debouncedMemoryMb])

  const lastAiInputSummary = useMemo(() => {
    if (!effectiveCapabilities) {
      return null
    }
    return {
      profileId,
      hardware: {
        receiverProfile: effectiveCapabilities.receiverProfile,
        availableVolatileMemoryMB:
          effectiveCapabilities.availableVolatileMemory,
        availableHDVideoPlayers: effectiveCapabilities.availableHDVideoPlayers,
        availableUHD1VideoPlayers:
          effectiveCapabilities.availableUHD1VideoPlayers,
        recognitionModules: effectiveCapabilities.recognitionModules,
        sensoryEffectTypes: effectiveCapabilities.sensoryEffectTypes,
      },
      scene: {
        id: activeScene.id,
        title: activeScene.title,
        teamFocus: activeScene.teamFocus,
        eventType: activeScene.eventType,
        intensityLevel: activeScene.intensityLevel,
        secondaryCameraAvailable: activeScene.secondaryCameraAvailable,
      },
      editorialSensoryHintSentToLlm: false,
    }
  }, [effectiveCapabilities, profileId, activeScene])

  const isBusy =
    capabilitiesStatus === 'loading' || orchestrationStatus === 'loading'

  // 1. Consulta GET /tv3/platform-capabilities ao trocar de perfil ou retry
  useEffect(() => {
    const controller = new AbortController()

    const run = async () => {
      setCapabilitiesStatus('loading')
      setCapabilitiesError(null)
      try {
        const response = await fetchPlatformCapabilities(profileId, {
          simulateVersionError,
          signal: controller.signal,
        })
        setCapabilities(response.platformCapabilities)
        setCapabilitiesStatus('ready')
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return
        }
        if (error instanceof Tv3CapabilitiesRequestError) {
          setCapabilitiesError(
            `Erro ABNT ${error.code} (HTTP ${error.status}): ${error.message}`,
          )
        } else {
          setCapabilitiesError(
            'Não foi possível consultar GET /tv3/platform-capabilities.',
          )
        }
        setCapabilitiesStatus('error')
      }
    }

    void run()

    return () => {
      controller.abort()
    }
  }, [profileId, simulateVersionError, capabilitiesReloadTick])

  // 2. Dispara POST /api/orchestrate apenas em mudanças reais de perfil, cena, memória efetiva, contexto ou fallback
  const activeSceneId = activeScene.id
  useEffect(() => {
    if (!effectiveCapabilities || capabilitiesStatus !== 'ready') {
      return
    }

    const controller = new AbortController()

    const run = async () => {
      setOrchestrationStatus('loading')
      setOrchestrationError(null)
      try {
        const nextPlan = await solicitarPlanoOrquestracao(
          {
            profileId,
            platformCapabilities: effectiveCapabilities,
            sceneEvent: activeScene,
          },
          {
            forceFallback,
            signal: controller.signal,
          },
        )
        setPlan(nextPlan)
        setOrchestrationStatus('ready')
        setSwappedAngles(false)

        const busMessage = montarMensagemSensorial(
          profileId,
          activeScene,
          nextPlan,
        )
        publicarMensagemSensorial(busMessage)

        setHistory((prev) => [
          {
            id: `${Date.now()}-${activeScene.id}-${profileId}`,
            timestampIso: busMessage.timestampIso,
            profileId,
            sceneId: activeScene.id,
            sceneTitle: activeScene.title,
            providerSource: nextPlan.providerSource,
            latencyMs: nextPlan.latencyMs,
            videoLayout: nextPlan.videoLayout,
            sensoryEnabled: nextPlan.sensoryModule.enabled,
          },
          ...prev.slice(0, 7),
        ])
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return
        }
        if (error instanceof ErroRequisicaoOrquestrador) {
          setOrchestrationError(
            `Erro ${error.code} (HTTP ${error.status}): ${error.message}`,
          )
        } else {
          setOrchestrationError(
            'Falha de comunicação com POST /api/orchestrate.',
          )
        }
        setOrchestrationStatus('error')
      }
    }

    void run()

    return () => {
      controller.abort()
    }
    // Dependemos de activeSceneId (e não de currentTimeSec) para evitar flooding de API
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    profileId,
    effectiveCapabilities,
    capabilitiesStatus,
    activeSceneId,
    forceFallback,
    orchestrationReloadTick,
  ])

  const selectProfile = useCallback(
    (nextProfile: ReceiverProfileId) => {
      if (isBusy || nextProfile === profileId) {
        return
      }
      setSimulateVersionError(false)
      setMemoryOverrideMb(null)
      setDebouncedMemoryMb(null)
      setProfileId(nextProfile)
    },
    [isBusy, profileId],
  )

  const clearMemoryOverride = useCallback(() => {
    setMemoryOverrideMb(null)
    setDebouncedMemoryMb(null)
  }, [])

  const retryCapabilities = useCallback(() => {
    setSimulateVersionError(false)
    setCapabilitiesReloadTick((tick) => tick + 1)
  }, [])

  const retryOrchestration = useCallback(() => {
    setOrchestrationReloadTick((tick) => tick + 1)
  }, [])

  const jumpToTime = useCallback((timeSec: number, autoPlay = true) => {
    const video = primaryVideoRef.current
    const safeTarget = Math.max(0, timeSec)
    if (video) {
      video.currentTime = safeTarget
      if (autoPlay) {
        void video.play().catch(() => {
          // Navegador pode bloquear autoplay sem interação prévia
        })
      }
    }
    setCurrentTimeSec(safeTarget)
  }, [])

  const togglePlayPause = useCallback(() => {
    const video = primaryVideoRef.current
    if (!video) {
      return
    }
    if (video.paused) {
      void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [])

  const toggleSwapAngles = useCallback(() => {
    setSwappedAngles((prev) => !prev)
  }, [])

  const triggerMultimodalCommand = useCallback(
    (
      action: 'swap_angle' | 'jump_goal' | 'toggle_play',
      channel: 'remote' | 'voice' | 'gesture',
    ) => {
      if (!plan) {
        return
      }
      if (channel === 'voice' && plan.multimodalMode === 'remote_only') {
        return
      }
      if (channel === 'gesture' && plan.multimodalMode !== 'voice_and_gesture') {
        return
      }

      let label = ''
      if (action === 'swap_angle') {
        if (plan.secondaryVideoEnabled) {
          setSwappedAngles((prev) => !prev)
          label = 'Alternar Ângulo de Câmera'
        } else {
          label = 'Alternar Ângulo (indisponível em stream único)'
        }
      } else if (action === 'jump_goal') {
        jumpToTime(129, true)
        label = 'Ir para Momento do Gol (129s)'
      } else {
        togglePlayPause()
        label = isPlaying ? 'Pausar Transmissão' : 'Retomar Transmissão'
      }

      setLastMultimodalAction({
        command: label,
        channel,
        timestampIso: new Date().toISOString(),
      })
    },
    [plan, jumpToTime, togglePlayPause, isPlaying],
  )

  return {
    manifest,
    primaryVideoRef,
    profileId,
    capabilities: effectiveCapabilities,
    baseCapabilities: capabilities,
    memoryOverrideMb,
    setMemoryOverrideMb,
    clearMemoryOverride,
    lastAiInputSummary,
    capabilitiesStatus,
    capabilitiesError,
    simulateVersionError,
    setSimulateVersionError,
    retryCapabilities,
    currentTimeSec,
    setCurrentTimeSec,
    durationSec,
    setDurationSec,
    isPlaying,
    setIsPlaying,
    activeScene,
    plan,
    orchestrationStatus,
    orchestrationError,
    retryOrchestration,
    forceFallback,
    setForceFallback,
    history,
    isBusy,
    selectProfile,
    jumpToTime,
    togglePlayPause,
    swappedAngles,
    toggleSwapAngles,
    lastMultimodalAction,
    triggerMultimodalCommand,
  }
}
