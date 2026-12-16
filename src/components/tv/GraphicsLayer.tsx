import {
  Activity,
  Lightbulb,
  Loader2,
  Radio,
} from 'lucide-react'
import type { BroadcastSceneEvent } from '../../types/broadcast.ts'
import type { OrchestrationPlan } from '../../types/orchestration.ts'

export interface GraphicsLayerProps {
  activeScene: BroadcastSceneEvent
  plan: OrchestrationPlan | null
  isLoading: boolean
  isPlanSynced?: boolean
}

export function CamadaGrafica({
  activeScene,
  plan,
  isLoading,
  isPlanSynced = true,
}: GraphicsLayerProps) {
  const graphicsMode = plan?.graphicsMode ?? 'compact_card'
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
      <div className="flex items-start justify-between gap-2 pt-5">
        {/* Card Tático / HUD (Broadcast Scorebug) */}
        <div
          className={`pointer-events-auto rounded-lg border border-white/12 border-l-2 bg-[#0D131F]/88 backdrop-blur-md transition-colors ${
            isGoal ? 'border-l-rose-500' : 'border-l-sky-400'
          } ${
            graphicsMode === 'compact_card'
              ? 'max-w-[275px] px-2.5 py-1.5'
              : 'max-w-[300px] px-3 py-2'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-sky-400">
              <Radio className="size-3" />
              {graphicsMode === 'compact_card'
                ? 'Card tático leve'
                : graphicsMode === 'expanded_tactical'
                  ? 'Placar tático expandido'
                  : 'HUD broadcast completo'}
            </span>
            {isGoal && (
              <span className="rounded bg-rose-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                Clímax: Gol
              </span>
            )}
          </div>

          <p className="mt-1 text-xs font-semibold text-slate-100">{headline}</p>

          {graphicsMode === 'compact_card' ? (
            <div className="mt-1 space-y-0.5">
              <p className="text-[10px] leading-snug text-slate-300">
                {tacticalNote}
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[10px] tabular-nums text-slate-400">
                <span>{activeScene.keyMetrics.possessionHint}</span>
                <span className="text-emerald-400">
                  {activeScene.keyMetrics.xgDelta}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-1.5 space-y-1.5">
              <p className="text-[11px] leading-snug text-slate-200">
                {tacticalNote}
              </p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-white/10 pt-1.5 font-mono text-[10px] tabular-nums">
                <div className="min-w-0">
                  <span className="block text-slate-500">POSSE</span>
                  <span className="block truncate text-slate-200">
                    {activeScene.keyMetrics.possessionHint}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-slate-500">xG</span>
                  <span className="block truncate text-emerald-400">
                    {activeScene.keyMetrics.xgDelta}
                  </span>
                </div>
                <div className="col-span-2 min-w-0">
                  <span className="block text-slate-500">MOMENTUM</span>
                  <span
                    title={activeScene.keyMetrics.momentum}
                    className="block truncate text-amber-300"
                  >
                    {activeScene.keyMetrics.momentum}
                  </span>
                </div>
              </div>

              {graphicsMode === 'full_broadcast_hud' && sensory && (
                <div className="flex items-center justify-between gap-2 rounded border border-white/10 bg-[#131A26]/90 px-2 py-1 text-[10px]">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <Lightbulb className="size-3 text-amber-400" />
                    <span>IoT sala:</span>
                    {sensory.enabled ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400">
                        <span
                          className="inline-block size-2 rounded-full border border-white/40"
                          style={{ backgroundColor: sensory.lightColorHex }}
                        />
                        <span className="capitalize">
                          {sensory.lightPattern}
                        </span>
                        <span className="font-mono tabular-nums text-emerald-300">
                          {sensory.targetTemperatureC}°C
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-500">Standby</span>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Activity className="size-3 text-sky-400" />
                    <span className="font-mono tabular-nums">8K</span>
                    <span>HUD</span>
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
            className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/40 bg-[#0D131F]/90 px-2.5 py-1 text-[11px] font-medium text-sky-300 backdrop-blur-md"
          >
            <Loader2 className="size-3.5 animate-spin" />
            Orquestrando IA...
          </div>
        )}
      </div>
    </div>
  )
}
