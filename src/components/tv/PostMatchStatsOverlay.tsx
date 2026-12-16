import { useState } from 'react'
import { BarChart3, RotateCcw, Sparkles, Trophy, X } from 'lucide-react'
import type { FinalMatchSummary } from '../../types/broadcast.ts'
import type { GraphicsOverlayMode } from '../../types/orchestration.ts'
import type { ReceiverProfileId } from '../../types/tv3.ts'

export interface PostMatchStatsOverlayProps {
  summary: FinalMatchSummary
  graphicsMode?: GraphicsOverlayMode
  profileId: ReceiverProfileId
  availableVolatileMemoryMb?: number
  onReplay: () => void
  onDismiss: () => void
}

export function PostMatchStatsOverlay({
  summary,
  profileId,
  availableVolatileMemoryMb,
  onReplay,
  onDismiss,
}: PostMatchStatsOverlayProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'ai_review'>('stats')

  const isCriticalMemory =
    availableVolatileMemoryMb !== undefined && availableVolatileMemoryMb < 64
  const isCompact = profileId === 'limited' || isCriticalMemory
  const aiReview = summary.aiMatchReview
  const canViewAiReview =
    profileId === 'advanced' && !isCriticalMemory && aiReview !== undefined
  const effectiveTab = canViewAiReview ? activeTab : 'stats'
  const visibleStats = isCompact ? summary.stats.slice(0, 4) : summary.stats

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={
        effectiveTab === 'ai_review'
          ? 'Resumo IA da partida pós-jogo'
          : 'Estatísticas oficiais de fim de jogo'
      }
      className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950/90 p-3 backdrop-blur-md"
    >
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-xl border border-zinc-700/90 bg-zinc-900/95 p-4 shadow-2xl">
        {/* Cabeçalho oficial de encerramento */}
        <div className="border-b border-zinc-800 pb-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-amber-300 uppercase">
              <Trophy className="size-3" />
              FIM DE JOGO · ESTATÍSTICAS OFICIAIS
            </span>
          </div>

          <p className="mt-1.5 font-mono text-[11px] text-zinc-400">
            {summary.venueDate}
          </p>

          <h2 className="mt-1 text-base font-bold tracking-tight text-zinc-100 tabular-nums sm:text-lg">
            {summary.homeTeam} {summary.homeScore} × {summary.awayScore}{' '}
            {summary.awayTeam}
          </h2>

          <p className="mt-1 text-[11px] leading-snug text-zinc-300">
            {summary.goalsSummary}
          </p>
        </div>

        {effectiveTab === 'ai_review' && aiReview ? (
          /* Visão de Resumo IA da Partida (exclusiva do perfil Avançado com RAM >= 64 MB) */
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-violet-500/40 bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-violet-200">
                <Sparkles className="size-3" />
                Análise Pós-Jogo Pré-Sintetizada (Simulação IA)
              </span>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
              <h3 className="text-xs font-semibold text-zinc-100 sm:text-sm">
                {aiReview.headline}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {aiReview.summary}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">
                Destaques Táticos
              </h4>
              <ul className="mt-1.5 space-y-1 text-xs text-zinc-200">
                {aiReview.highlights.slice(0, 3).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-md border border-zinc-800/80 bg-zinc-950/50 px-2.5 py-1.5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1 size-1.5 shrink-0 rounded-full bg-violet-400"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">
                Melhores Atuações
              </h4>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {aiReview.topPerformers.map((performer) => (
                  <div
                    key={performer.player}
                    className="rounded-md border border-zinc-800 bg-zinc-950/60 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-100">
                        {performer.player}
                      </span>
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-emerald-300">
                        {performer.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-400">
                      {performer.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Tabela semântica de estatísticas oficiais */
          <div className="mt-3">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-[11px] font-semibold text-zinc-400">
                  <th scope="col" className="w-1/4 pb-1.5 text-center">
                    {summary.homeTeam}
                  </th>
                  <th scope="col" className="w-2/4 pb-1.5 text-center">
                    Estatística
                  </th>
                  <th scope="col" className="w-1/4 pb-1.5 text-center">
                    {summary.awayTeam}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {visibleStats.map((row) => (
                  <tr key={row.label} className="text-zinc-200">
                    <td className="py-1.5 text-center font-mono font-semibold tabular-nums text-sky-300">
                      {row.homeValue}
                    </td>
                    <th
                      scope="row"
                      className="py-1.5 text-center text-[11px] font-medium text-zinc-300"
                    >
                      {row.label}
                    </th>
                    <td className="py-1.5 text-center font-mono font-semibold tabular-nums text-zinc-200">
                      {row.awayValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {isCompact && summary.stats.length > visibleStats.length && (
              <p className="mt-2 text-center font-mono text-[10px] text-zinc-400">
                Modo Compacto · exibindo {visibleStats.length} de{' '}
                {summary.stats.length} métricas oficiais
              </p>
            )}
          </div>
        )}

        {/* Ações de pós-jogo */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3">
          <div>
            {canViewAiReview && effectiveTab === 'stats' && (
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setActiveTab('ai_review')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/50 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <Sparkles className="size-3.5" />
                Ver Resumo IA da Partida
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {canViewAiReview && effectiveTab === 'ai_review' && (
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setActiveTab('stats')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/50 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <BarChart3 className="size-3.5" />
                Voltar às Estatísticas
              </button>
            )}
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <RotateCcw className="size-3.5" />
              Assistir Novamente
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/90 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="size-3.5" />
              Fechar Tabela
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
