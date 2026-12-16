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

function buildOrchestrationCacheKey(
  profileId: ReceiverProfileId,
  availableVolatileMemory: number,
  sceneId: string,
  forceFallback: boolean,
): string {
  return `${profileId}|${availableVolatileMemory}|${sceneId}|${forceFallback}`
}

export function useTransmissaoAdaptativa() {
  const manifest = useMemo(() => getBroadcastManifest(), [])
  const primaryVideoRef = useRef<HTMLVideoElement | null>(null)
  const planCacheRef = useRef<Map<string, OrchestrationPlan>>(new Map())
  const prefetchPromisesRef = useRef<Map<string, Promise<OrchestrationPlan>>>(
    new Map(),
  )
  const prefetchAbortControllerRef = useRef<AbortController | null>(null)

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
  const [planMeta, setPlanMeta] = useState<{
    sceneId: string
    profileId: ReceiverProfileId
    memoryMb: number
  } | null>(null)
  const [orchestrationStatus, setOrchestrationStatus] = useState<
    'loading' | 'ready' | 'error'
  >('loading')
  const [orchestrationError, setOrchestrationError] = useState<string | null>(
    null,
  )
  const [orchestrationReloadTick, setOrchestrationReloadTick] = useState(0)
  const [history, setHistory] = useState<OrchestrationLogEntry[]>([])

  const [focusOverride, setFocusOverride] = useState<{
    sceneId: string
    swapped: boolean
  }>({ sceneId: '', swapped: false })
  const [angleSelection, setAngleSelection] = useState<{
    sceneId: string
    index: number
  }>({ sceneId: '', index: 0 })
  const [hudVisible, setHudVisible] = useState(true)
  const [showPostMatchStats, setShowPostMatchStats] = useState(false)
  const [lastMultimodalAction, setLastMultimodalAction] =
    useState<MultimodalActionFeedback | null>(null)

  const activeScene: BroadcastSceneEvent = useMemo(
    () => resolveSceneAtTime(currentTimeSec, manifest),
    [currentTimeSec, manifest],
  )

  const swappedAngles =
    focusOverride.sceneId === activeScene.id && focusOverride.swapped
  const replayAngleIndex =
    angleSelection.sceneId === activeScene.id ? angleSelection.index : 0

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
  const isPlanSynced =
    plan !== null &&
    planMeta !== null &&
    planMeta.sceneId === activeScene.id &&
    planMeta.profileId === profileId &&
    (effectiveCapabilities
      ? planMeta.memoryMb === effectiveCapabilities.availableVolatileMemory
      : true)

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

    const applyPlan = (nextPlan: OrchestrationPlan) => {
      setPlan(nextPlan)
      setPlanMeta({
        sceneId: activeScene.id,
        profileId,
        memoryMb: effectiveCapabilities.availableVolatileMemory,
      })
      setOrchestrationStatus('ready')
      setOrchestrationError(null)
      if (!nextPlan.secondaryVideoEnabled) {
        setFocusOverride({ sceneId: activeScene.id, swapped: false })
      }

      const busMessage = montarMensagemSensorial(
        profileId,
        activeScene,
        nextPlan,
      )
      publicarMensagemSensorial(busMessage)

      setHistory((prev) => {
        const latest = prev[0]
        if (
          latest &&
          latest.profileId === profileId &&
          latest.sceneId === activeScene.id &&
          latest.providerSource === nextPlan.providerSource &&
          latest.videoLayout === nextPlan.videoLayout &&
          latest.sensoryEnabled === nextPlan.sensoryModule.enabled
        ) {
          return prev
        }
        return [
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
        ]
      })
    }

    const cacheKey = buildOrchestrationCacheKey(
      profileId,
      effectiveCapabilities.availableVolatileMemory,
      activeScene.id,
      forceFallback,
    )
    const cachedPlan = planCacheRef.current.get(cacheKey)
    if (cachedPlan) {
      applyPlan(cachedPlan)
      return
    }

    const controller = new AbortController()
    let cancelled = false

    const run = async () => {
      const inFlightPromise = prefetchPromisesRef.current.get(cacheKey)
      setOrchestrationStatus('loading')
      setOrchestrationError(null)
      try {
        const nextPlan = inFlightPromise
          ? await inFlightPromise
          : await solicitarPlanoOrquestracao(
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
        if (cancelled || controller.signal.aborted) {
          return
        }
        planCacheRef.current.set(cacheKey, nextPlan)
        applyPlan(nextPlan)
      } catch (error: unknown) {
        if (cancelled || controller.signal.aborted) {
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
      cancelled = true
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

  // 2b. Gerencia ciclo de vida do AbortController de prefetch quando perfil, capacidades ou fallback mudam
  useEffect(() => {
    const controller = new AbortController()
    prefetchAbortControllerRef.current = controller
    const promisesMap = prefetchPromisesRef.current

    return () => {
      controller.abort()
      if (prefetchAbortControllerRef.current === controller) {
        prefetchAbortControllerRef.current = null
      }
      promisesMap.clear()
    }
  }, [profileId, effectiveCapabilities, capabilitiesStatus, forceFallback])

  const prefetchSceneEvent = useCallback(
    async (
      targetScene: BroadcastSceneEvent,
    ): Promise<OrchestrationPlan | null> => {
      if (capabilitiesStatus !== 'ready' || !effectiveCapabilities) {
        return null
      }
      const cacheKey = buildOrchestrationCacheKey(
        profileId,
        effectiveCapabilities.availableVolatileMemory,
        targetScene.id,
        forceFallback,
      )
      const cached = planCacheRef.current.get(cacheKey)
      if (cached) {
        return cached
      }
      const existingPromise = prefetchPromisesRef.current.get(cacheKey)
      if (existingPromise) {
        return await existingPromise.catch(() => null)
      }

      const controller = prefetchAbortControllerRef.current
      if (!controller || controller.signal.aborted) {
        return null
      }

      const promise = solicitarPlanoOrquestracao(
        {
          profileId,
          platformCapabilities: effectiveCapabilities,
          sceneEvent: targetScene,
        },
        {
          forceFallback,
          signal: controller.signal,
        },
      )
        .then((prefetchedPlan) => {
          if (!controller.signal.aborted) {
            planCacheRef.current.set(cacheKey, prefetchedPlan)
          }
          return prefetchedPlan
        })
        .finally(() => {
          if (prefetchPromisesRef.current.get(cacheKey) === promise) {
            prefetchPromisesRef.current.delete(cacheKey)
          }
        })

      // Evita unhandled rejection caso o prefetch seja oportunístico em background
      void promise.catch(() => {})
      prefetchPromisesRef.current.set(cacheKey, promise)
      return await promise.catch(() => null)
    },
    [capabilitiesStatus, effectiveCapabilities, forceFallback, profileId],
  )

  const prefetchSceneById = useCallback(
    (sceneId: string) => {
      const target = manifest.scenes.find((scene) => scene.id === sceneId)
      if (target) {
        void prefetchSceneEvent(target)
      }
    },
    [manifest.scenes, prefetchSceneEvent],
  )

  // 2c. Lookahead sequencial em cadeia (+1 e +2) assim que a cena atual estabiliza, evitando rajada 429 e cobrindo latências altas da LLM
  useEffect(() => {
    if (
      capabilitiesStatus !== 'ready' ||
      !effectiveCapabilities ||
      orchestrationStatus !== 'ready' ||
      !isPlanSynced
    ) {
      return
    }

    let cancelled = false
    const currentIndex = manifest.scenes.findIndex(
      (scene) => scene.id === activeSceneId,
    )
    if (currentIndex < 0) {
      return
    }

    const warmAheadSequentially = async () => {
      const nextScene = manifest.scenes[currentIndex + 1]
      if (!nextScene) {
        return
      }
      await prefetchSceneEvent(nextScene)
      if (cancelled) {
        return
      }

      const secondNextScene = manifest.scenes[currentIndex + 2]
      if (
        secondNextScene &&
        (isPlaying || effectiveCapabilities.sensoryEffectTypes.length > 0)
      ) {
        await prefetchSceneEvent(secondNextScene)
      }
    }

    void warmAheadSequentially()
    return () => {
      cancelled = true
    }
  }, [
    isPlaying,
    capabilitiesStatus,
    effectiveCapabilities,
    orchestrationStatus,
    isPlanSynced,
    activeSceneId,
    manifest.scenes,
    prefetchSceneEvent,
  ])

  const selectProfile = useCallback(
    (nextProfile: ReceiverProfileId) => {
      if (isBusy || nextProfile === profileId) {
        return
      }
      setSimulateVersionError(false)
      setMemoryOverrideMb(null)
      setDebouncedMemoryMb(null)
      setFocusOverride({ sceneId: '', swapped: false })
      setAngleSelection({ sceneId: '', index: 0 })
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
    setShowPostMatchStats(false)
  }, [])

  const toggleHud = useCallback(() => {
    setHudVisible((prev) => !prev)
  }, [])

  const handleVideoEnded = useCallback(() => {
    setIsPlaying(false)
    setShowPostMatchStats(true)
  }, [])

  const dismissPostMatchStats = useCallback(() => {
    setShowPostMatchStats(false)
  }, [])

  const replayFromStart = useCallback(() => {
    setShowPostMatchStats(false)
    jumpToTime(0, true)
  }, [jumpToTime])

  const handleVideoTimeUpdate = useCallback(
    (timeSec: number) => {
      setCurrentTimeSec(timeSec)
      if (timeSec < durationSec - 1.5) {
        setShowPostMatchStats(false)
      }
    },
    [durationSec],
  )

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
    setFocusOverride((prev) => ({
      sceneId: activeSceneId,
      swapped: prev.sceneId === activeSceneId ? !prev.swapped : true,
    }))
  }, [activeSceneId])

  const cycleReplayAngle = useCallback(() => {
    const angles = activeScene.secondaryAngles ?? []
    if (angles.length <= 1) {
      return null
    }
    const nextIndex = (replayAngleIndex + 1) % angles.length
    setAngleSelection({ sceneId: activeSceneId, index: nextIndex })
    return {
      index: nextIndex,
      label: angles[nextIndex]?.label ?? `Ângulo ${nextIndex + 1}`,
    }
  }, [activeScene.secondaryAngles, activeSceneId, replayAngleIndex])

  const triggerMultimodalCommand = useCallback(
    (
      action:
        | 'cycle_angle'
        | 'swap_focus'
        | 'toggle_hud'
        | 'jump_goal'
        | 'toggle_play',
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
      if (action === 'swap_focus') {
        if (plan.secondaryVideoEnabled) {
          setFocusOverride((prev) => ({
            sceneId: activeSceneId,
            swapped: prev.sceneId === activeSceneId ? !prev.swapped : true,
          }))
          label = 'Alternar Foco (Principal ↔ Replay)'
        } else {
          label = 'Alternar Foco (indisponível em stream único)'
        }
      } else if (action === 'cycle_angle') {
        const angles = activeScene.secondaryAngles ?? []
        if (
          plan.videoLayout === 'multiview_uhd' &&
          plan.secondaryVideoEnabled &&
          angles.length > 1
        ) {
          const nextIndex = (replayAngleIndex + 1) % angles.length
          setAngleSelection({ sceneId: activeSceneId, index: nextIndex })
          const angleLabel =
            angles[nextIndex]?.label ?? `Ângulo ${nextIndex + 1}`
          label = `Ângulo ${nextIndex + 1}/${angles.length}: ${angleLabel}`
        } else {
          label = 'Alternar Ângulo (disponível no Multiview durante o gol)'
        }
      } else if (action === 'toggle_hud') {
        const nextVisible = !hudVisible
        setHudVisible(nextVisible)
        label = nextVisible ? 'Exibir HUD Tático' : 'Ocultar HUD Tático'
      } else if (action === 'jump_goal') {
        const goalJump =
          manifest.quickJumps.find((j) => j.id === 'jump-flamengo-winner') ??
          manifest.quickJumps[manifest.quickJumps.length - 1]
        const targetSec = goalJump?.timeSec ?? 119
        jumpToTime(targetSec, true)
        label = `Ir para Momento do Gol (${targetSec}s)`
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
    [
      plan,
      activeSceneId,
      activeScene.secondaryAngles,
      replayAngleIndex,
      hudVisible,
      manifest.quickJumps,
      jumpToTime,
      togglePlayPause,
      isPlaying,
    ],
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
    isPlanSynced,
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
    replayAngleIndex,
    cycleReplayAngle,
    hudVisible,
    toggleHud,
    showPostMatchStats,
    handleVideoEnded,
    handleVideoTimeUpdate,
    dismissPostMatchStats,
    replayFromStart,
    prefetchSceneById,
    lastMultimodalAction,
    triggerMultimodalCommand,
  }
}
