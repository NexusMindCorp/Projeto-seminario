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
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#0B0F17]/92 p-3 backdrop-blur-md"
    >
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-xl border border-white/10 bg-[#131A26]/95 p-4 shadow-2xl">
        {/* Cabeçalho oficial de encerramento */}
        <div className="border-b border-white/10 pb-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
              <Trophy className="size-3" />
              Fim de jogo — Estatísticas oficiais
            </span>
          </div>

          <p className="mt-1.5 text-[11px] tabular-nums text-slate-400">
            {summary.venueDate}
          </p>

          <h2 className="mt-1 text-base font-bold tracking-tight text-slate-100 tabular-nums sm:text-lg">
            {summary.homeTeam} {summary.homeScore} × {summary.awayScore}{' '}
            {summary.awayTeam}
          </h2>

          <p className="mt-1 text-[11px] leading-snug text-slate-300">
            {summary.goalsSummary}
          </p>
        </div>

        {effectiveTab === 'ai_review' && aiReview ? (
          /* Visão de Resumo IA da Partida (exclusiva do perfil Avançado com RAM >= 64 MB) */
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-violet-400/35 bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-200">
                <Sparkles className="size-3" />
                Análise pós-jogo pré-sintetizada (Simulação IA)
              </span>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0B0F17]/65 p-3">
              <h3 className="text-xs font-semibold text-slate-100 sm:text-sm">
                {aiReview.headline}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {aiReview.summary}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-300">
                Destaques táticos
              </h4>
              <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                {aiReview.highlights.slice(0, 3).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-md border border-white/10 bg-[#0B0F17]/55 px-2.5 py-1.5"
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
              <h4 className="text-xs font-semibold text-slate-300">
                Melhores atuações
              </h4>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {aiReview.topPerformers.map((performer) => (
                  <div
                    key={performer.player}
                    className="rounded-md border border-white/10 bg-[#1B2434]/80 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-100">
                        {performer.player}
                      </span>
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-emerald-300">
                        {performer.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">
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
                <tr className="border-b border-white/10 text-[11px] font-semibold text-slate-400">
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
              <tbody className="divide-y divide-white/10">
                {visibleStats.map((row) => (
                  <tr key={row.label} className="text-slate-200">
                    <td className="py-1.5 text-center font-mono font-semibold tabular-nums text-sky-300">
                      {row.homeValue}
                    </td>
                    <th
                      scope="row"
                      className="py-1.5 text-center text-[11px] font-medium text-slate-300"
                    >
                      {row.label}
                    </th>
                    <td className="py-1.5 text-center font-mono font-semibold tabular-nums text-slate-200">
                      {row.awayValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {isCompact && summary.stats.length > visibleStats.length && (
              <p className="mt-2 text-center text-[11px] tabular-nums text-slate-400">
                Modo compacto: exibindo{' '}
                <span className="font-mono">{visibleStats.length}</span> de{' '}
                <span className="font-mono">{summary.stats.length}</span>{' '}
                métricas oficiais
              </p>
            )}
          </div>
        )}

        {/* Ações de pós-jogo */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div>
            {canViewAiReview && effectiveTab === 'stats' && (
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setActiveTab('ai_review')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/45 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <Sparkles className="size-3.5" />
                Ver resumo IA da partida
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {canViewAiReview && effectiveTab === 'ai_review' && (
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setActiveTab('stats')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/45 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <BarChart3 className="size-3.5" />
                Voltar às estatísticas
              </button>
            )}
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <RotateCcw className="size-3.5" />
              Assistir novamente
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1B2434] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-[#232F44] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="size-3.5" />
              Fechar tabela
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
