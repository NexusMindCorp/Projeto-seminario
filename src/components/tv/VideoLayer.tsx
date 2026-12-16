import {
  AlertTriangle,
  ArrowLeftRight,
  Camera,
  Eye,
  EyeOff,
  Film,
  Layers,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { resolveSecondaryVideoTime } from '../../services/broadcastMetadataService.ts'
import { avaliarSincronizacaoSecundaria } from '../../services/videoSyncService.ts'
import type {
  BroadcastManifest,
  BroadcastSceneEvent,
} from '../../types/broadcast.ts'
import type { OrchestrationPlan } from '../../types/orchestration.ts'

const SECONDARY_SEEK_COOLDOWN_MS = 1500
const PLAYBACK_RATE_TOLERANCE = 0.005

export interface VideoLayerProps {
  manifest: BroadcastManifest
  activeScene: BroadcastSceneEvent
  plan: OrchestrationPlan | null
  primaryVideoRef: RefObject<HTMLVideoElement | null>
  currentTimeSec: number
  durationSec: number
  isPlaying: boolean
  swappedAngles: boolean
  replayAngleIndex?: number
  hudVisible?: boolean
  onToggleHud?: () => void
  onTimeUpdate: (timeSec: number) => void
  onLoadedMetadata: (durationSec: number) => void
  onPlayStateChange: (playing: boolean) => void
  onEnded?: () => void
  onTogglePlayPause: () => void
  onSwapAngles: () => void
  onCycleReplayAngle?: () => void
  onPrefetchSceneById?: (sceneId: string) => void
  postMatchOverlay?: ReactNode
  children?: ReactNode
}

function formatarTimecode(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function CamadaVideo({
  manifest,
  activeScene,
  plan,
  primaryVideoRef,
  currentTimeSec,
  durationSec,
  isPlaying,
  swappedAngles,
  replayAngleIndex = 0,
  hudVisible,
  onToggleHud,
  onTimeUpdate,
  onLoadedMetadata,
  onPlayStateChange,
  onEnded,
  onTogglePlayPause,
  onSwapAngles,
  onCycleReplayAngle,
  onPrefetchSceneById,
  postMatchOverlay,
  children,
}: VideoLayerProps) {
  const secondaryVideoRef = useRef<HTMLVideoElement | null>(null)
  const lastSecondarySeekAtRef = useRef<number>(0)
  const lastClipAngleKeyRef = useRef<string>('')
  const [useFallbackMedia, setUseFallbackMedia] = useState(false)
  const [mediaUnavailable, setMediaUnavailable] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [localHudVisible, setLocalHudVisible] = useState(true)

  const effectiveHudVisible = hudVisible ?? localHudVisible
  const handleToggleHud =
    onToggleHud ?? (() => setLocalHudVisible((prev) => !prev))

  const activeSource = useFallbackMedia
    ? manifest.fallbackVideo
    : manifest.primaryVideo

  const videoLayout = plan?.videoLayout ?? 'single_saving'
  const showSecondaryPlayer =
    activeScene.secondaryCameraAvailable &&
    Boolean(plan?.secondaryVideoEnabled) &&
    videoLayout !== 'single_saving' &&
    !mediaUnavailable

  const isMultiview = videoLayout === 'multiview_uhd' && showSecondaryPlayer
  const isPip = videoLayout === 'pip_hd' && showSecondaryPlayer

  const angles = activeScene.secondaryAngles
  const hasMultipleAngles = Boolean(angles && angles.length > 1)
  const safeAngleIndex =
    angles && angles.length > 0
      ? Math.max(0, replayAngleIndex) % angles.length
      : 0
  const activeAngle =
    angles && angles.length > 0 ? angles[safeAngleIndex] : undefined

  // Áudio permanece sempre exclusivo da transmissão principal, mesmo ao alternar foco
  const primaryMuted = isMuted
  const secondaryMuted = true

  // Pré-aquece os clipes dedicados de replay no cache HTTP do navegador uma única vez
  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    const uniqueUrls = new Set<string>()
    for (const scene of manifest.scenes) {
      if (scene.secondaryVideoSrc) {
        uniqueUrls.add(scene.secondaryVideoSrc)
      }
    }
    if (uniqueUrls.size === 0) {
      return
    }

    const controller = new AbortController()
    for (const src of uniqueUrls) {
      void fetch(src, { signal: controller.signal }).catch(() => {})
    }

    return () => {
      controller.abort()
    }
  }, [manifest])

  // Coerência de áudio ao alternar foco (PiP HD e Multiview UHD) ou acionar Mute global
  useEffect(() => {
    const primary = primaryVideoRef.current
    const secondary = secondaryVideoRef.current
    if (primary) {
      primary.muted = primaryMuted
    }
    if (secondary) {
      secondary.muted = secondaryMuted
    }
  }, [primaryMuted, primaryVideoRef, secondaryMuted])

  // Sincronização do 2º elemento <video>: loop nativo fluido em clipes dedicados;
  // rate_nudge + cooldown apenas quando o secundário reutiliza o vídeo principal.
  useEffect(() => {
    const primary = primaryVideoRef.current
    const secondary = secondaryVideoRef.current
    if (!primary || !secondary || !showSecondaryPlayer) {
      lastClipAngleKeyRef.current = ''
      return
    }

    const syncPlayPauseAndRate = () => {
      if (
        Math.abs(secondary.playbackRate - primary.playbackRate) >
        PLAYBACK_RATE_TOLERANCE
      ) {
        secondary.playbackRate = primary.playbackRate
      }

      if (primary.paused && !secondary.paused) {
        secondary.pause()
      } else if (
        !primary.paused &&
        secondary.paused &&
        secondary.readyState >= 2
      ) {
        void secondary.play().catch(() => {})
      }
    }

    if (activeScene.secondaryVideoSrc) {
      const angleStartSec =
        activeScene.secondaryAngles?.[safeAngleIndex]?.startSec ?? 0
      const clipAngleKey = `${activeScene.id}:${safeAngleIndex}`

      const applyAngleStart = () => {
        if (secondary.readyState >= 1) {
          secondary.currentTime = angleStartSec
          lastClipAngleKeyRef.current = clipAngleKey
        }
        syncPlayPauseAndRate()
      }

      const handleExplicitSeek = () => {
        const secondaryMediaDuration =
          activeScene.secondaryClipDurationSec ??
          (Number.isFinite(secondary.duration) && secondary.duration > 1
            ? secondary.duration
            : durationSec)
        const targetTime = resolveSecondaryVideoTime(
          activeScene,
          primary.currentTime,
          secondaryMediaDuration,
          safeAngleIndex,
        )
        if (secondary.readyState >= 1) {
          secondary.currentTime = targetTime
        }
        syncPlayPauseAndRate()
      }

      if (lastClipAngleKeyRef.current !== clipAngleKey) {
        applyAngleStart()
      } else {
        syncPlayPauseAndRate()
      }

      primary.addEventListener('play', syncPlayPauseAndRate)
      primary.addEventListener('pause', syncPlayPauseAndRate)
      primary.addEventListener('ratechange', syncPlayPauseAndRate)
      primary.addEventListener('seeking', handleExplicitSeek)
      primary.addEventListener('seeked', handleExplicitSeek)
      secondary.addEventListener('loadedmetadata', applyAngleStart)
      secondary.addEventListener('loadeddata', syncPlayPauseAndRate)
      secondary.addEventListener('canplay', syncPlayPauseAndRate)

      return () => {
        primary.removeEventListener('play', syncPlayPauseAndRate)
        primary.removeEventListener('pause', syncPlayPauseAndRate)
        primary.removeEventListener('ratechange', syncPlayPauseAndRate)
        primary.removeEventListener('seeking', handleExplicitSeek)
        primary.removeEventListener('seeked', handleExplicitSeek)
        secondary.removeEventListener('loadedmetadata', applyAngleStart)
        secondary.removeEventListener('loadeddata', syncPlayPauseAndRate)
        secondary.removeEventListener('canplay', syncPlayPauseAndRate)
      }
    }

    lastClipAngleKeyRef.current = ''
    const syncSecondary = (forceHardSeek = false) => {
      const secondaryMediaDuration =
        Number.isFinite(primary.duration) && primary.duration > 1
          ? primary.duration
          : durationSec
      const targetTime = resolveSecondaryVideoTime(
        activeScene,
        primary.currentTime,
        secondaryMediaDuration,
        safeAngleIndex,
      )

      if (secondary.readyState >= 1) {
        const nowMs = Date.now()
        const msSinceLastSeek =
          lastSecondarySeekAtRef.current === 0
            ? SECONDARY_SEEK_COOLDOWN_MS
            : nowMs - lastSecondarySeekAtRef.current

        const decision = avaliarSincronizacaoSecundaria({
          targetTimeSec: targetTime,
          secondaryCurrentTimeSec: secondary.currentTime,
          primaryPlaybackRate: primary.playbackRate,
          isSecondarySeeking: secondary.seeking,
          forceHardSeek,
          msSinceLastSeek,
          seekCooldownMs: SECONDARY_SEEK_COOLDOWN_MS,
        })

        if (decision.action === 'hard_seek') {
          lastSecondarySeekAtRef.current = nowMs
          secondary.currentTime = decision.targetTimeSec
          if (
            Math.abs(secondary.playbackRate - primary.playbackRate) >
            PLAYBACK_RATE_TOLERANCE
          ) {
            secondary.playbackRate = primary.playbackRate
          }
        } else if (
          Math.abs(secondary.playbackRate - decision.recommendedPlaybackRate) >
          PLAYBACK_RATE_TOLERANCE
        ) {
          secondary.playbackRate = decision.recommendedPlaybackRate
        }
      } else if (
        Math.abs(secondary.playbackRate - primary.playbackRate) >
        PLAYBACK_RATE_TOLERANCE
      ) {
        secondary.playbackRate = primary.playbackRate
      }

      if (primary.paused && !secondary.paused) {
        secondary.pause()
      } else if (
        !primary.paused &&
        secondary.paused &&
        secondary.readyState >= 2
      ) {
        void secondary.play().catch(() => {})
      }
    }

    const handleExplicitSeek = () => syncSecondary(true)
    const handleSoftSync = () => syncSecondary(false)

    syncSecondary(false)

    primary.addEventListener('play', handleSoftSync)
    primary.addEventListener('pause', handleSoftSync)
    primary.addEventListener('seeking', handleExplicitSeek)
    primary.addEventListener('seeked', handleExplicitSeek)
    primary.addEventListener('ratechange', handleSoftSync)
    primary.addEventListener('timeupdate', handleSoftSync)
    secondary.addEventListener('loadedmetadata', handleSoftSync)
    secondary.addEventListener('canplay', handleSoftSync)

    return () => {
      primary.removeEventListener('play', handleSoftSync)
      primary.removeEventListener('pause', handleSoftSync)
      primary.removeEventListener('seeking', handleExplicitSeek)
      primary.removeEventListener('seeked', handleExplicitSeek)
      primary.removeEventListener('ratechange', handleSoftSync)
      primary.removeEventListener('timeupdate', handleSoftSync)
      secondary.removeEventListener('loadedmetadata', handleSoftSync)
      secondary.removeEventListener('canplay', handleSoftSync)
    }
  }, [
    activeScene,
    durationSec,
    primaryVideoRef,
    safeAngleIndex,
    showSecondaryPlayer,
  ])

  const handleVideoError = () => {
    if (!useFallbackMedia) {
      setUseFallbackMedia(true)
    } else {
      setMediaUnavailable(true)
    }
  }

  const handleSeekBar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextSec = Number(event.target.value)
    const video = primaryVideoRef.current
    if (video && Number.isFinite(nextSec)) {
      video.currentTime = nextSec
    }
    onTimeUpdate(nextSec)
  }

  const toggleMute = () => {
    setIsMuted((prev) => !prev)
  }

  const goalMarkers = manifest.scenes.filter(
    (scene) => scene.eventType === 'goal_climax',
  )
  const safeDuration = Math.max(1, durationSec)

  const layoutBadge =
    videoLayout === 'multiview_uhd'
      ? showSecondaryPlayer
        ? 'Multiview Split UHD (2 players)'
        : 'UHD principal (cena sem 2ª câmera)'
      : videoLayout === 'pip_hd'
        ? showSecondaryPlayer
          ? 'Picture-in-Picture HD (2 players)'
          : 'HD principal (cena sem 2ª câmera)'
        : 'Stream único econômico (1 player)'

  const primarySlotClassName = isMultiview
    ? swappedAngles
      ? 'col-start-1 row-start-2 md:col-start-2 md:row-start-1 relative aspect-video w-full overflow-hidden rounded-lg border border-emerald-400/35 bg-[#090D14]'
      : 'col-start-1 row-start-1 md:col-start-1 md:row-start-1 relative aspect-video w-full overflow-hidden rounded-lg border border-sky-400/40 bg-[#090D14]'
    : isPip && swappedAngles
      ? 'absolute right-3 bottom-3 z-20 aspect-video w-[34%] max-w-[260px] min-w-[160px] overflow-hidden rounded-lg border border-sky-400/50 bg-[#090D14] shadow-2xl'
      : 'relative h-full w-full overflow-hidden bg-[#090D14]'

  const secondarySlotClassName = isMultiview
    ? swappedAngles
      ? 'col-start-1 row-start-1 md:col-start-1 md:row-start-1 relative aspect-video w-full overflow-hidden rounded-lg border border-sky-400/40 bg-[#090D14]'
      : 'col-start-1 row-start-2 md:col-start-2 md:row-start-1 relative aspect-video w-full overflow-hidden rounded-lg border border-emerald-400/35 bg-[#090D14]'
    : isPip
      ? swappedAngles
        ? 'relative h-full w-full overflow-hidden bg-[#090D14]'
        : 'absolute right-3 bottom-3 z-20 aspect-video w-[34%] max-w-[260px] min-w-[160px] overflow-hidden rounded-lg border border-sky-400/50 bg-[#090D14] shadow-2xl'
      : 'hidden'

  return (
    <section
      aria-label="Receptor TV 3.0 — Camada de Vídeo e Gráficos"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0D131F] shadow-2xl"
    >
      {/* Barra superior de telemetria da tela do receptor */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#131A26]/95 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/25 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
            TV 3.0
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            {layoutBadge}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {showSecondaryPlayer && (
            <button
              type="button"
              onClick={onSwapAngles}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#1B2434] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-[#232F44] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ArrowLeftRight className="size-3" />
              Alternar foco
            </button>
          )}
          {isMultiview && hasMultipleAngles && angles && onCycleReplayAngle && (
            <button
              type="button"
              onClick={onCycleReplayAngle}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium tabular-nums text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Camera className="size-3" />
              {`Alternar ângulo (${safeAngleIndex + 1}/${angles.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleHud}
            aria-pressed={!effectiveHudVisible}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#1B2434] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-[#232F44] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {effectiveHudVisible ? (
              <>
                <EyeOff className="size-3" />
                Ocultar HUD
              </>
            ) : (
              <>
                <Eye className="size-3" />
                Mostrar HUD
              </>
            )}
          </button>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-400">
            <span>{activeSource.resolution}</span>
            <span aria-hidden="true" className="text-slate-600">
              |
            </span>
            <span>
              {formatarTimecode(currentTimeSec)} /{' '}
              {formatarTimecode(durationSec)}
            </span>
          </span>
        </div>
      </div>

      {/* Palco principal (16:9 no modo único/PiP ou Estúdio Multiview UHD sem corte) */}
      <div className="relative">
        {mediaUnavailable ? (
          <div className="relative aspect-video w-full bg-[#090D14]">
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="rounded-full border border-amber-400/35 bg-amber-500/10 p-3 text-amber-400">
                <AlertTriangle className="size-6" />
              </div>
              <div className="max-w-md space-y-1">
                <h3 className="text-sm font-semibold text-slate-100">
                  Mídia local (.mp4) não encontrada em{' '}
                  <code className="font-mono text-amber-300">public/videos/</code>
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Posicione os arquivos{' '}
                  <code className="font-mono text-slate-300">
                    {manifest.primaryVideo.src}
                  </code>{' '}
                  ou{' '}
                  <code className="font-mono text-slate-300">
                    {manifest.fallbackVideo.src}
                  </code>{' '}
                  para reprodução real. A orquestração da IA e os metadados
                  continuam operacionais via linha do tempo abaixo.
                </p>
              </div>
            </div>

            {effectiveHudVisible && (
              <div className="pointer-events-none absolute inset-0 z-10">
                {children}
              </div>
            )}
          </div>
        ) : (
          <div
            className={
              isMultiview
                ? 'grid grid-cols-1 items-center gap-2 bg-[#0B0F17] p-2 md:grid-cols-[2.1fr_1fr]'
                : 'relative aspect-video w-full bg-[#090D14]'
            }
          >
            {/* Player 1 — Sinal Principal (mantido montado ao alternar foco) */}
            <div className={primarySlotClassName}>
              <video
                ref={primaryVideoRef}
                src={activeSource.src}
                muted={primaryMuted}
                playsInline
                preload="metadata"
                onError={handleVideoError}
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration
                  if (Number.isFinite(dur) && dur > 0) {
                    onLoadedMetadata(dur)
                  }
                }}
                onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
                onSeeked={(e) => onTimeUpdate(e.currentTarget.currentTime)}
                onPlay={() => onPlayStateChange(true)}
                onPause={() => onPlayStateChange(false)}
                onEnded={() => {
                  if (onEnded) {
                    onEnded()
                  } else {
                    onPlayStateChange(false)
                  }
                }}
                className="h-full w-full object-contain"
              />

              <div className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0F17]/80 px-2 py-0.5 text-[10px] font-medium text-slate-100 backdrop-blur-xs">
                <Film className="size-3 text-sky-400" />
                {isMultiview ? (
                  swappedAngles ? (
                    'Cam 1 — Sinal principal'
                  ) : (
                    'Sinal principal (Ao vivo)'
                  )
                ) : (
                  <>
                    <span>Sinal principal</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {activeSource.resolution}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Player 2 — Sincronizado (PiP HD ou Multiview Split UHD, mantido montado ao alternar foco) */}
            {showSecondaryPlayer && (
              <div className={secondarySlotClassName}>
                <video
                  ref={secondaryVideoRef}
                  src={activeScene.secondaryVideoSrc ?? activeSource.src}
                  loop={Boolean(activeScene.secondaryVideoSrc)}
                  muted={secondaryMuted}
                  playsInline
                  preload="auto"
                  className="h-full w-full object-contain"
                />
                <div className="pointer-events-none absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#0B0F17]/80 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 backdrop-blur-xs">
                  <Layers className="size-2.5" />
                  {isMultiview
                    ? activeAngle && angles
                      ? `UHD Cam 2 (${safeAngleIndex + 1}/${angles.length}) — ${activeAngle.label}`
                      : `UHD Cam 2 — ${activeScene.secondaryLabel}`
                    : `PiP HD — ${activeScene.secondaryLabel}`}
                </div>
              </div>
            )}

            {/* Camada displayLayers[graphics] sempre sobre o vídeo em foco 16:9 */}
            {effectiveHudVisible && (
              <div
                className={
                  isMultiview
                    ? 'pointer-events-none relative z-10 col-start-1 row-start-1 aspect-video w-full md:col-start-1 md:row-start-1'
                    : 'pointer-events-none absolute inset-0 z-10'
                }
              >
                {children}
              </div>
            )}
          </div>
        )}

        {postMatchOverlay}
      </div>

      {/* Controles de transporte da transmissão */}
      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 bg-[#131A26]/95 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onTogglePlayPause}
          aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
          className="inline-flex size-8 items-center justify-center rounded-md border border-white/10 bg-[#1B2434] text-slate-100 transition hover:border-sky-400/50 hover:bg-[#232F44] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {isPlaying ? (
            <Pause className="size-4" />
          ) : (
            <Play className="size-4" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Ativar áudio' : 'Silenciar áudio'}
          className="inline-flex size-8 items-center justify-center rounded-md border border-white/10 bg-[#1B2434] text-slate-200 transition hover:border-sky-400/50 hover:bg-[#232F44] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {isMuted ? (
            <VolumeX className="size-4 text-slate-400" />
          ) : (
            <Volume2 className="size-4" />
          )}
        </button>

        <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
          <span className="font-mono text-xs tabular-nums text-slate-300">
            {formatarTimecode(currentTimeSec)}
          </span>
          <div className="relative flex flex-1 flex-col justify-center">
            {goalMarkers.length > 0 && (
              <div className="relative mb-0.5 h-2 w-full">
                {goalMarkers.map((scene) => {
                  const leftPercent = Math.min(
                    99,
                    Math.max(1, (scene.startTimeSec / safeDuration) * 100),
                  )
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      title={`${scene.title} (${formatarTimecode(scene.startTimeSec)})`}
                      aria-label={`Ir para ${scene.title} em ${formatarTimecode(scene.startTimeSec)}`}
                      onMouseEnter={() => onPrefetchSceneById?.(scene.id)}
                      onFocus={() => onPrefetchSceneById?.(scene.id)}
                      onClick={() => {
                        const video = primaryVideoRef.current
                        if (video) {
                          video.currentTime = scene.startTimeSec
                        }
                        onTimeUpdate(scene.startTimeSec)
                      }}
                      style={{ left: `${leftPercent}%` }}
                      className="absolute top-0 h-2 w-1.5 -translate-x-1/2 cursor-pointer rounded-full bg-rose-500/85 ring-1 ring-rose-300/60 transition hover:scale-125 hover:bg-rose-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    />
                  )
                })}
              </div>
            )}

            <div className="relative flex items-center">
              {goalMarkers.length > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-3 -translate-y-1/2"
                >
                  {goalMarkers.map((scene) => {
                    const leftPercent = Math.min(
                      99,
                      Math.max(1, (scene.startTimeSec / safeDuration) * 100),
                    )
                    return (
                      <span
                        key={scene.id}
                        title={scene.title}
                        style={{ left: `${leftPercent}%` }}
                        className="absolute top-0 h-3 w-0.5 -translate-x-1/2 rounded-full bg-rose-500/85 ring-1 ring-rose-300/60"
                      />
                    )
                  })}
                </div>
              )}

              <input
                type="range"
                min={0}
                max={Math.max(1, Math.floor(durationSec))}
                step={1}
                value={Math.min(
                  Math.floor(currentTimeSec),
                  Math.floor(durationSec),
                )}
                onChange={handleSeekBar}
                aria-label="Linha do tempo da transmissão"
                className="relative z-10 h-1.5 w-full cursor-pointer accent-sky-400 focus-visible:outline-2 focus-visible:outline-sky-400"
              />
            </div>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {formatarTimecode(durationSec)}
          </span>
        </div>
      </div>
    </section>
  )
}
