import {
  AlertTriangle,
  ArrowLeftRight,
  Film,
  Layers,
  Pause,
  Play,
  Radio,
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
  onTimeUpdate: (timeSec: number) => void
  onLoadedMetadata: (durationSec: number) => void
  onPlayStateChange: (playing: boolean) => void
  onTogglePlayPause: () => void
  onSwapAngles: () => void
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
  onTimeUpdate,
  onLoadedMetadata,
  onPlayStateChange,
  onTogglePlayPause,
  onSwapAngles,
  children,
}: VideoLayerProps) {
  const secondaryVideoRef = useRef<HTMLVideoElement | null>(null)
  const lastSecondarySeekAtRef = useRef<number>(0)
  const [useFallbackMedia, setUseFallbackMedia] = useState(false)
  const [mediaUnavailable, setMediaUnavailable] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  const activeSource = useFallbackMedia
    ? manifest.fallbackVideo
    : manifest.primaryVideo

  const videoLayout = plan?.videoLayout ?? 'single_saving'
  const showSecondaryPlayer =
    Boolean(plan?.secondaryVideoEnabled) &&
    videoLayout !== 'single_saving' &&
    !mediaUnavailable

  const isMultiview = videoLayout === 'multiview_uhd' && showSecondaryPlayer
  const isPip = videoLayout === 'pip_hd' && showSecondaryPlayer

  const primaryMuted = isMuted || (showSecondaryPlayer && swappedAngles)
  const secondaryMuted = isMuted || !showSecondaryPlayer || !swappedAngles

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
  }, [
    isMuted,
    primaryMuted,
    primaryVideoRef,
    secondaryMuted,
    showSecondaryPlayer,
    swappedAngles,
  ])

  // Sincronização suave do 2º elemento <video> (rate_nudge contínuo + cooldown de hard_seek)
  useEffect(() => {
    const primary = primaryVideoRef.current
    const secondary = secondaryVideoRef.current
    if (!primary || !secondary || !showSecondaryPlayer) {
      return
    }

    const syncSecondary = (forceHardSeek = false) => {
      const effectiveDuration =
        Number.isFinite(primary.duration) && primary.duration > 1
          ? primary.duration
          : durationSec
      const targetTime = resolveSecondaryVideoTime(
        activeScene,
        primary.currentTime,
        effectiveDuration,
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
  }, [activeScene, durationSec, primaryVideoRef, showSecondaryPlayer])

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

  const layoutBadge =
    videoLayout === 'multiview_uhd'
      ? showSecondaryPlayer
        ? 'MULTIVIEW SPLIT UHD · 2 PLAYERS'
        : 'UHD PRINCIPAL · CENA SEM 2ª CÂMERA'
      : videoLayout === 'pip_hd'
        ? showSecondaryPlayer
          ? 'PICTURE-IN-PICTURE HD · 2 PLAYERS'
          : 'HD PRINCIPAL · CENA SEM 2ª CÂMERA'
        : 'STREAM ÚNICO ECONÔMICO · 1 PLAYER'

  const primarySlotClassName = isMultiview
    ? swappedAngles
      ? 'col-start-1 row-start-2 md:col-start-2 md:row-start-1 relative aspect-video w-full overflow-hidden rounded-lg border border-emerald-500/40 bg-black'
      : 'col-start-1 row-start-1 md:col-start-1 md:row-start-1 md:row-span-2 relative aspect-video w-full overflow-hidden rounded-lg border border-sky-500/50 bg-black'
    : isPip && swappedAngles
      ? 'absolute right-3 bottom-3 z-20 aspect-video w-[34%] max-w-[260px] min-w-[160px] overflow-hidden rounded-lg border border-sky-400/70 bg-black shadow-2xl'
      : 'relative h-full w-full overflow-hidden bg-black'

  const secondarySlotClassName = isMultiview
    ? swappedAngles
      ? 'col-start-1 row-start-1 md:col-start-1 md:row-start-1 md:row-span-2 relative aspect-video w-full overflow-hidden rounded-lg border border-sky-500/50 bg-black'
      : 'col-start-1 row-start-2 md:col-start-2 md:row-start-1 relative aspect-video w-full overflow-hidden rounded-lg border border-emerald-500/40 bg-black'
    : isPip
      ? swappedAngles
        ? 'relative h-full w-full overflow-hidden bg-black'
        : 'absolute right-3 bottom-3 z-20 aspect-video w-[34%] max-w-[260px] min-w-[160px] overflow-hidden rounded-lg border border-sky-400/70 bg-black shadow-2xl'
      : 'hidden'

  const focusedCameraLabel = swappedAngles
    ? activeScene.secondaryLabel
    : 'Sinal Principal · Ao Vivo'
  const secondaryWindowLabel = swappedAngles
    ? 'Sinal Principal · Ao Vivo'
    : activeScene.secondaryLabel

  return (
    <section
      aria-label="Receptor TV 3.0 — Camada de Vídeo e Gráficos"
      className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl"
    >
      {/* Barra superior de telemetria da tela do receptor */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/90 bg-zinc-900/80 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            DISPLAY LAYERS · VIDEO + GRAPHICS
          </span>
          <span className="font-mono text-[11px] text-zinc-400">
            {layoutBadge}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {showSecondaryPlayer && (
            <button
              type="button"
              onClick={onSwapAngles}
              className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ArrowLeftRight className="size-3" />
              Alternar Foco
            </button>
          )}
          <span className="font-mono text-[11px] tabular-nums text-zinc-400">
            {activeSource.resolution} · {formatarTimecode(currentTimeSec)} /{' '}
            {formatarTimecode(durationSec)}
          </span>
        </div>
      </div>

      {/* Palco principal (16:9 no modo único/PiP ou Estúdio Multiview UHD sem corte) */}
      {mediaUnavailable ? (
        <div className="relative aspect-video w-full bg-black">
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="rounded-full border border-amber-500/40 bg-amber-500/10 p-3 text-amber-400">
              <AlertTriangle className="size-6" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-sm font-semibold text-zinc-100">
                Mídia local (.mp4) não encontrada em{' '}
                <code className="font-mono text-amber-300">public/videos/</code>
              </h3>
              <p className="text-xs leading-relaxed text-zinc-400">
                Posicione os arquivos{' '}
                <code className="font-mono text-zinc-300">
                  {manifest.primaryVideo.src}
                </code>{' '}
                ou{' '}
                <code className="font-mono text-zinc-300">
                  {manifest.fallbackVideo.src}
                </code>{' '}
                para reprodução real. A orquestração da IA e os metadados
                continuam operacionais via linha do tempo abaixo.
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 z-10">
            {children}
          </div>
        </div>
      ) : (
        <div
          className={
            isMultiview
              ? 'grid grid-cols-1 items-start gap-2.5 bg-zinc-950 p-2.5 md:grid-cols-[1.6fr_1fr] md:grid-rows-[auto_auto]'
              : 'relative aspect-video w-full bg-black'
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
              onPlay={() => onPlayStateChange(true)}
              onPause={() => onPlayStateChange(false)}
              onEnded={() => onPlayStateChange(false)}
              className="h-full w-full object-contain"
            />

            <div className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-100 backdrop-blur-xs">
              <Film className="size-3 text-sky-400" />
              {isMultiview
                ? swappedAngles
                  ? 'CAM 1 · SINAL PRINCIPAL'
                  : 'SINAL PRINCIPAL · AO VIVO'
                : `SINAL PRINCIPAL · ${activeSource.resolution}`}
            </div>
          </div>

          {/* Player 2 — Sincronizado (PiP HD ou Multiview Split UHD, mantido montado ao alternar foco) */}
          {showSecondaryPlayer && (
            <div className={secondarySlotClassName}>
              <video
                ref={secondaryVideoRef}
                src={activeSource.src}
                muted={secondaryMuted}
                playsInline
                preload="auto"
                className="h-full w-full object-contain"
              />
              <div className="pointer-events-none absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                <Layers className="size-2.5" />
                {isMultiview ? 'UHD CAM 2 · ' : 'PiP HD · '}
                {activeScene.secondaryLabel}
              </div>
            </div>
          )}

          {/* Painel de Contexto da Câmera Secundária (coluna 2, linha 2 no Multiview UHD) */}
          {isMultiview && (
            <div className="col-start-1 row-start-3 rounded-lg border border-zinc-800 bg-zinc-900/90 p-3 text-xs md:col-start-2 md:row-start-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-400 uppercase">
                  <Radio className="size-3" />
                  Estúdio Multiview UHD
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    isMuted
                      ? 'bg-zinc-800 text-zinc-400'
                      : 'bg-sky-500/15 text-sky-300'
                  }`}
                >
                  {isMuted ? (
                    <VolumeX className="size-2.5" />
                  ) : (
                    <Volume2 className="size-2.5" />
                  )}
                  {isMuted ? 'Mute global' : 'Áudio no foco'}
                </span>
              </div>

              <div className="mt-2 space-y-1 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500">FOCO PRINCIPAL</span>
                  <span className="truncate font-semibold text-sky-300">
                    {focusedCameraLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500">JANELA SECUNDÁRIA</span>
                  <span className="truncate text-emerald-300">
                    {secondaryWindowLabel}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onSwapAngles}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1.5 text-[11px] font-medium text-sky-100 transition hover:border-sky-400 hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <ArrowLeftRight className="size-3.5" />
                {swappedAngles
                  ? 'Voltar para Sinal Principal'
                  : 'Trazer para Foco Principal'}
              </button>
            </div>
          )}

          {/* Camada displayLayers[graphics] sempre sobre o vídeo em foco 16:9 */}
          <div
            className={
              isMultiview
                ? 'pointer-events-none relative z-10 col-start-1 row-start-1 aspect-video w-full md:col-start-1 md:row-start-1 md:row-span-2'
                : 'pointer-events-none absolute inset-0 z-10'
            }
          >
            {children}
          </div>
        </div>
      )}

      {/* Controles de transporte da transmissão */}
      <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onTogglePlayPause}
          aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
          className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800 text-zinc-100 transition hover:border-sky-500 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-sky-400"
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
          className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800 text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {isMuted ? (
            <VolumeX className="size-4 text-zinc-400" />
          ) : (
            <Volume2 className="size-4" />
          )}
        </button>

        <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
          <span className="font-mono text-xs tabular-nums text-zinc-300">
            {formatarTimecode(currentTimeSec)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(durationSec))}
            step={1}
            value={Math.min(Math.floor(currentTimeSec), Math.floor(durationSec))}
            onChange={handleSeekBar}
            aria-label="Linha do tempo da transmissão"
            className="h-1.5 w-full cursor-pointer accent-sky-400"
          />
          <span className="font-mono text-xs tabular-nums text-zinc-500">
            {formatarTimecode(durationSec)}
          </span>
        </div>
      </div>
    </section>
  )
}
