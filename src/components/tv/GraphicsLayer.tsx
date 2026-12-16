import {
  Activity,
  Hand,
  Lightbulb,
  Loader2,
  Mic,
  Radio,
  TvMinimal,
} from 'lucide-react'
import type { MultimodalActionFeedback } from '../../hooks/useAdaptiveBroadcast.ts'
import type { BroadcastSceneEvent } from '../../types/broadcast.ts'
import type { OrchestrationPlan } from '../../types/orchestration.ts'

export interface GraphicsLayerProps {
  activeScene: BroadcastSceneEvent
  plan: OrchestrationPlan | null
  isLoading: boolean
  isPlanSynced?: boolean
  lastMultimodalAction: MultimodalActionFeedback | null
  onTriggerMultimodal: (
    action: 'swap_angle' | 'jump_goal' | 'toggle_play',
    channel: 'remote' | 'voice' | 'gesture',
  ) => void
}

export function CamadaGrafica({
  activeScene,
  plan,
  isLoading,
  isPlanSynced = true,
  lastMultimodalAction,
  onTriggerMultimodal,
}: GraphicsLayerProps) {
  const graphicsMode = plan?.graphicsMode ?? 'compact_card'
  const multimodalMode = plan?.multimodalMode ?? 'remote_only'
  const sensory = plan?.sensoryModule
  const isGoal = activeScene.eventType === 'goal_climax'
  const headline = isPlanSynced
    ? plan?.aiHeadline || activeScene.title
    : activeScene.title
  const tacticalNote = isPlanSynced
    ? plan?.aiTacticalNote || activeScene.tacticalSummary
    : activeScene.tacticalSummary

  return (
    <div
      aria-label="Camada Gráfica Modular Ginga-HTML5"
      className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5"
    >
      {/* Linha superior: indicador de orquestração + overlay tático conforme graphicsMode */}
      <div className="flex items-start justify-between gap-2 pt-6">
        {/* Card Tático / HUD */}
        <div
          className={`pointer-events-auto rounded-lg border backdrop-blur-md transition-colors ${
            isGoal
              ? 'border-red-500/60 bg-zinc-950/85'
              : 'border-zinc-700/80 bg-zinc-950/80'
          } ${
            graphicsMode === 'compact_card'
              ? 'max-w-[295px] px-2.5 py-2'
              : 'max-w-[315px] px-3 py-2.5'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wide text-sky-400 uppercase">
              <Radio className="size-3" />
              {graphicsMode === 'compact_card'
                ? 'Card Tático Leve'
                : graphicsMode === 'expanded_tactical'
                  ? 'Placar Tático Expandido'
                  : 'HUD Broadcast Completo'}
            </span>
            {isGoal && (
              <span className="rounded bg-red-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                CLÍMAX · GOL
              </span>
            )}
          </div>

          <p className="mt-1 text-xs font-semibold text-zinc-100">{headline}</p>

          {graphicsMode === 'compact_card' ? (
            <div className="mt-1 space-y-0.5">
              <p className="text-[10px] leading-snug text-zinc-300">
                {tacticalNote}
              </p>
              <p className="font-mono text-[10px] tabular-nums text-zinc-400">
                {activeScene.keyMetrics.possessionHint} ·{' '}
                {activeScene.keyMetrics.xgDelta}
              </p>
            </div>
          ) : (
            <div className="mt-1.5 space-y-1.5">
              <p className="text-[11px] leading-snug text-zinc-200">
                {tacticalNote}
              </p>
              <div className="grid grid-cols-3 gap-1.5 border-t border-zinc-800 pt-1.5 font-mono text-[10px] tabular-nums">
                <div>
                  <span className="block text-zinc-500">POSSE</span>
                  <span className="text-zinc-200">
                    {activeScene.keyMetrics.possessionHint}
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-500">xG</span>
                  <span className="text-emerald-400">
                    {activeScene.keyMetrics.xgDelta}
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-500">MOMENTUM</span>
                  <span className="truncate text-amber-300">
                    {activeScene.keyMetrics.momentum}
                  </span>
                </div>
              </div>

              {graphicsMode === 'full_broadcast_hud' && sensory && (
                <div className="flex items-center justify-between gap-2 rounded border border-zinc-800 bg-zinc-900/80 px-2 py-1 text-[10px]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300">
                    <Lightbulb className="size-3 text-amber-400" />
                    IoT Sala:{' '}
                    {sensory.enabled ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <span
                          className="inline-block size-2 rounded-full border border-white/40"
                          style={{ backgroundColor: sensory.lightColorHex }}
                        />
                        {sensory.lightPattern.toUpperCase()} ·{' '}
                        {sensory.targetTemperatureC}°C
                      </span>
                    ) : (
                      <span className="text-zinc-500">Standby</span>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-zinc-400">
                    <Activity className="size-3 text-sky-400" />
                    8K HUD
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Badge discreto de loading sem layout shift */}
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/40 bg-zinc-950/90 px-2.5 py-1 font-mono text-[11px] text-sky-300 backdrop-blur-md"
          >
            <Loader2 className="size-3.5 animate-spin" />
            Orquestrando IA...
          </div>
        )}
      </div>

      {/* Linha inferior esquerda: Módulo Multimodal encaixado pela IA */}
      <div className="flex items-end justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-950/85 px-2.5 py-1.5 backdrop-blur-md">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-zinc-300">
            {multimodalMode === 'remote_only' && (
              <>
                <TvMinimal className="size-3 text-zinc-400" />
                CONTROLE REMOTO
              </>
            )}
            {multimodalMode === 'voice' && (
              <>
                <Mic className="size-3 text-sky-400" />
                VOZ ATIVA
              </>
            )}
            {multimodalMode === 'voice_and_gesture' && (
              <>
                <Hand className="size-3 text-emerald-400" />
                VOZ + GESTOS
              </>
            )}
          </span>

          <span className="h-3 w-px bg-zinc-700" aria-hidden="true" />

          {multimodalMode === 'remote_only' && (
            <button
              type="button"
              onClick={() => onTriggerMultimodal('toggle_play', 'remote')}
              className="rounded border border-zinc-700 bg-zinc-800/90 px-2 py-0.5 text-[10px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              Simular D-Pad: Play/Pause
            </button>
          )}

          {multimodalMode !== 'remote_only' && (
            <>
              <button
                type="button"
                onClick={() => onTriggerMultimodal('swap_angle', 'voice')}
                className="rounded border border-sky-500/50 bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                Simular Voz: Alternar Ângulo
              </button>
              <button
                type="button"
                onClick={() => onTriggerMultimodal('jump_goal', 'voice')}
                className="rounded border border-sky-500/50 bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                Simular Voz: Ir ao Gol
              </button>
            </>
          )}

          {multimodalMode === 'voice_and_gesture' && (
            <button
              type="button"
              onClick={() => onTriggerMultimodal('swap_angle', 'gesture')}
              className="rounded border border-emerald-500/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-200 transition hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-emerald-400"
            >
              Simular Gesto: Trocar Foco
            </button>
          )}

          {lastMultimodalAction && (
            <span className="ml-1 rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
              [{lastMultimodalAction.channel.toUpperCase()}]{' '}
              {lastMultimodalAction.command}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
