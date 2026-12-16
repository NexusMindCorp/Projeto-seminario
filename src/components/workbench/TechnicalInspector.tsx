import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Cpu,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Tv,
} from 'lucide-react'
import { useState } from 'react'
import type { OrchestrationPlan } from '../../types/orchestration.ts'
import type {
  PlatformCapabilities,
  ReceiverProfileId,
} from '../../types/tv3.ts'

export interface TechnicalInspectorProps {
  profileId: ReceiverProfileId
  capabilities: PlatformCapabilities | null
  baseCapabilities: PlatformCapabilities | null
  memoryOverrideMb: number | null
  onChangeMemoryOverrideMb: (next: number | null) => void
  onClearMemoryOverride: () => void
  lastAiInputSummary: Record<string, unknown> | null
  capabilitiesStatus: 'loading' | 'ready' | 'error'
  capabilitiesError: string | null
  simulateVersionError: boolean
  onToggleSimulateVersionError: (next: boolean) => void
  onRetryCapabilities: () => void
  plan: OrchestrationPlan | null
  orchestrationStatus: 'loading' | 'ready' | 'error'
  orchestrationError: string | null
  onRetryOrchestration: () => void
  forceFallback: boolean
  onToggleForceFallback: (next: boolean) => void
  isBusy: boolean
  onSelectProfile: (profileId: ReceiverProfileId) => void
}

const PROFILE_OPTIONS: Array<{
  id: ReceiverProfileId
  title: string
  subtitle: string
  badge: string
}> = [
  {
    id: 'limited',
    title: 'Perfil 1: Limitado',
    subtitle: 'Set-Top Box | 38 MB | 0 players extras',
    badge: 'STB 4K',
  },
  {
    id: 'medium',
    title: 'Perfil 2: Médio',
    subtitle: 'Smart TV 4K | 95 MB | 1 HD | Voz',
    badge: 'TV 4K',
  },
  {
    id: 'advanced',
    title: 'Perfil 3: Avançado',
    subtitle: 'Smart TV 8K | 420 MB | 2 UHD1 | Voz/Gestos | IoT',
    badge: 'TV 8K',
  },
]

function obterMetaProvedor(plan: OrchestrationPlan | null): {
  label: string
  className: string
} {
  if (!plan) {
    return {
      label: 'Aguardando...',
      className: 'border-white/10 bg-[#1B2434] text-slate-300',
    }
  }
  if (plan.providerSource === 'gemini_live') {
    return {
      label: 'Gemini Live',
      className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    }
  }
  if (plan.providerSource === 'alt_llm') {
    return {
      label: 'Provedor alternativo',
      className: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    }
  }
  return {
    label: 'Contingência local',
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  }
}

export function InspetorTecnico({
  profileId,
  capabilities,
  baseCapabilities,
  memoryOverrideMb,
  onChangeMemoryOverrideMb,
  onClearMemoryOverride,
  lastAiInputSummary,
  capabilitiesStatus,
  capabilitiesError,
  simulateVersionError,
  onToggleSimulateVersionError,
  onRetryCapabilities,
  plan,
  orchestrationStatus,
  orchestrationError,
  onRetryOrchestration,
  forceFallback,
  onToggleForceFallback,
  isBusy,
  onSelectProfile,
}: TechnicalInspectorProps) {
  const [activeTab, setActiveTab] = useState<'ai' | 'abnt'>('ai')
  const providerMeta = obterMetaProvedor(plan)

  return (
    <aside
      aria-label="Inspetor técnico ABNT e diagnóstico de orquestração IA"
      className="flex flex-col gap-3"
    >
      {/* 1. Seletor dos 3 Perfis Normativos */}
      <section className="rounded-xl border border-white/10 bg-[#131A26] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
            <Tv className="size-3.5 text-sky-400" />
            Perfil do receptor
          </h2>
          <span className="font-mono text-[10px] text-slate-400">
            ABNT NBR 25609 | v2.0
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Selecionar perfil de hardware do receptor TV 3.0"
          className="mt-2.5 grid grid-cols-1 gap-2"
        >
          {PROFILE_OPTIONS.map((option) => {
            const active = option.id === profileId
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={isBusy}
                onClick={() => onSelectProfile(option.id)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? 'border-sky-400/60 bg-[#1B2434] text-slate-100'
                    : 'border-white/10 bg-[#0E141F] text-slate-300 hover:border-white/20 hover:bg-[#172030]'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">{option.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {option.subtitle}
                  </div>
                </div>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    active
                      ? 'bg-sky-400 text-[#0B0F17]'
                      : 'bg-[#1B2434] text-slate-400'
                  }`}
                >
                  {option.badge}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. Simulação Dinâmica de Hardware e Switches de Contingência */}
      <section className="rounded-xl border border-white/10 bg-[#131A26] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
            <SlidersHorizontal className="size-3.5 text-sky-400" />
            Simulação dinâmica de hardware
          </h2>
          {memoryOverrideMb !== null && (
            <button
              type="button"
              onClick={onClearMemoryOverride}
              className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#1B2434] px-2 py-0.5 text-[10px] text-slate-200 transition hover:border-white/20 hover:bg-[#232E42] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <RotateCcw className="size-2.5" />
              Resetar
            </button>
          )}
        </div>

        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor="volatile-memory-slider" className="text-slate-300">
              Memória volátil
            </label>
            <span className="font-mono font-semibold tabular-nums text-sky-300">
              {memoryOverrideMb ??
                baseCapabilities?.availableVolatileMemory ??
                0}{' '}
              MB
              {memoryOverrideMb !== null && (
                <span className="ml-1.5 font-sans text-[10px] font-medium text-amber-400">
                  (dinâmico)
                </span>
              )}
            </span>
          </div>
          <input
            id="volatile-memory-slider"
            type="range"
            min={24}
            max={512}
            step={8}
            value={
              memoryOverrideMb ??
              baseCapabilities?.availableVolatileMemory ??
              95
            }
            onChange={(e) => onChangeMemoryOverrideMb(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-sky-400 focus-visible:outline-2 focus-visible:outline-sky-400"
          />
          <div className="flex justify-between font-mono text-[10px] tabular-nums text-slate-400">
            <span>24 MB (crítica)</span>
            <span>95 MB</span>
            <span>512 MB (ampla)</span>
          </div>
        </div>

        {/* Switches Táteis de Demonstração (Fallback & Erro 107) */}
        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/10 pt-3 sm:grid-cols-2">
          <button
            type="button"
            role="switch"
            aria-checked={forceFallback}
            onClick={() => onToggleForceFallback(!forceFallback)}
            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400 ${
              forceFallback
                ? 'border-amber-400/50 bg-[#1B2434] text-amber-200'
                : 'border-white/10 bg-[#0E141F] text-slate-300 hover:border-white/20 hover:bg-[#172030]'
            }`}
          >
            <span className="leading-tight">Testar Contingência Local</span>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors ${
                forceFallback
                  ? 'border-amber-400/60 bg-amber-500/30'
                  : 'border-white/15 bg-[#1B2434]'
              }`}
            >
              <span
                className={`inline-block size-3 rounded-full transition-transform ${
                  forceFallback
                    ? 'translate-x-3.5 bg-amber-400'
                    : 'translate-x-0.5 bg-slate-400'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={simulateVersionError}
            onClick={() =>
              onToggleSimulateVersionError(!simulateVersionError)
            }
            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400 ${
              simulateVersionError
                ? 'border-rose-400/50 bg-[#1B2434] text-rose-200'
                : 'border-white/10 bg-[#0E141F] text-slate-300 hover:border-white/20 hover:bg-[#172030]'
            }`}
          >
            <span className="leading-tight">Simular Erro ABNT 107</span>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors ${
                simulateVersionError
                  ? 'border-rose-400/60 bg-rose-500/30'
                  : 'border-white/15 bg-[#1B2434]'
              }`}
            >
              <span
                className={`inline-block size-3 rounded-full transition-transform ${
                  simulateVersionError
                    ? 'translate-x-3.5 bg-rose-400'
                    : 'translate-x-0.5 bg-slate-400'
                }`}
              />
            </span>
          </button>
        </div>
      </section>

      {/* Alertas de erro padronizados (Estado Error obrigatório) */}
      {(capabilitiesStatus === 'error' || orchestrationStatus === 'error') && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-rose-500/50 bg-rose-950/40 p-3 text-xs text-rose-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
            <div className="flex-1 space-y-1.5">
              <p className="font-semibold text-rose-100">
                Falha de comunicação na bancada
              </p>
              {capabilitiesError && <p>{capabilitiesError}</p>}
              {orchestrationError && <p>{orchestrationError}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {capabilitiesStatus === 'error' && (
                  <button
                    type="button"
                    onClick={onRetryCapabilities}
                    className="inline-flex items-center gap-1 rounded border border-rose-400/50 bg-rose-500/20 px-2.5 py-1 text-[11px] font-medium text-rose-100 transition hover:bg-rose-500/30 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    <RefreshCw className="size-3" />
                    Tentar WebService novamente
                  </button>
                )}
                {orchestrationStatus === 'error' && (
                  <button
                    type="button"
                    onClick={onRetryOrchestration}
                    className="inline-flex items-center gap-1 rounded border border-rose-400/50 bg-rose-500/20 px-2.5 py-1 text-[11px] font-medium text-rose-100 transition hover:bg-rose-500/30 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    <RefreshCw className="size-3" />
                    Reexecutar orquestração IA
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Diagnóstico e hardware em 2 Abas Compactas */}
      <section className="rounded-xl border border-white/10 bg-[#131A26] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
            {activeTab === 'ai' ? (
              <Sparkles className="size-3.5 text-emerald-400" />
            ) : (
              <Cpu className="size-3.5 text-amber-400" />
            )}
            Diagnóstico e hardware
          </h2>
          {plan && activeTab === 'ai' && (
            <span className="font-mono text-[11px] tabular-nums text-slate-400">
              {plan.latencyMs} ms
            </span>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Alternar entre decisão da IA e telemetria de hardware ABNT"
          className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#0E141F] p-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-ai"
            aria-selected={activeTab === 'ai'}
            aria-controls="panel-ai"
            onClick={() => setActiveTab('ai')}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400 ${
              activeTab === 'ai'
                ? 'border-sky-400/50 bg-[#1B2434] text-slate-100'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Decisão IA
          </button>
          <button
            type="button"
            role="tab"
            id="tab-abnt"
            aria-selected={activeTab === 'abnt'}
            aria-controls="panel-abnt"
            onClick={() => setActiveTab('abnt')}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400 ${
              activeTab === 'abnt'
                ? 'border-sky-400/50 bg-[#1B2434] text-slate-100'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Hardware ABNT
          </button>
        </div>

        {activeTab === 'ai' ? (
          <div
            role="tabpanel"
            id="panel-ai"
            aria-labelledby="tab-ai"
            className="mt-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${providerMeta.className}`}
              >
                {providerMeta.label}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                {plan ? `${plan.latencyMs} ms` : '—'}
              </span>
            </div>

            <p className="mt-2.5 min-h-[44px] rounded-lg border border-white/10 bg-[#0E141F] p-2.5 text-xs leading-relaxed text-slate-300">
              {plan
                ? plan.reasoning
                : 'Consultando capacidades do receptor e gerando plano modular...'}
            </p>

            {/* Peças Encaixadas vs Bloqueadas */}
            <div className="mt-3 grid grid-cols-1 gap-2.5">
              <div>
                <h3 className="text-[11px] font-semibold text-emerald-400">
                  Peças encaixadas (
                  <span className="font-mono tabular-nums">
                    {plan?.enabledPieces.length ?? 0}
                  </span>
                  )
                </h3>
                <ul className="mt-1.5 space-y-1">
                  {(plan?.enabledPieces ?? []).map((piece) => (
                    <li
                      key={piece}
                      className="flex items-center gap-1.5 text-[11px] text-slate-200"
                    >
                      <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />
                      <span>{piece}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold text-slate-400">
                  Peças bloqueadas (
                  <span className="font-mono tabular-nums">
                    {plan?.blockedPieces.length ?? 0}
                  </span>
                  )
                </h3>
                {plan && plan.blockedPieces.length === 0 ? (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Nenhuma peça bloqueada — receptor com capacidade máxima.
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1">
                    {(plan?.blockedPieces ?? []).map((piece) => (
                      <li
                        key={piece}
                        className="flex items-center gap-1.5 text-[11px] text-slate-400"
                      >
                        <Lock className="size-3 shrink-0 text-slate-500" />
                        <span>{piece}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Transparência Entrada -> Saída JSON da IA */}
            <details className="mt-3 rounded-lg border border-white/10 bg-[#0E141F] p-3">
              <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-200 select-none focus-visible:outline-2 focus-visible:outline-sky-400">
                <Code2 className="size-3.5 text-sky-400" />
                Ver Entrada → JSON Gerado pela IA
              </summary>
              <div className="mt-3 space-y-3 font-mono text-[11px]">
                <div>
                  <span className="font-sans text-[11px] font-medium text-slate-400">
                    Entrada (sem editorialSensoryHint):
                  </span>
                  <pre className="mt-1.5 max-h-80 overflow-auto rounded-md border border-white/10 bg-[#0B0F17] p-2.5 leading-relaxed text-slate-200">
                    {JSON.stringify(lastAiInputSummary, null, 2)}
                  </pre>
                </div>
                <div>
                  <span className="font-sans text-[11px] font-medium text-slate-400">
                    Saída ({plan?.providerSource ?? 'pending'}):
                  </span>
                  <pre className="mt-1.5 max-h-[420px] overflow-auto rounded-md border border-white/10 bg-[#0B0F17] p-2.5 leading-relaxed text-emerald-300">
                    {JSON.stringify(plan, null, 2)}
                  </pre>
                </div>
              </div>
            </details>
          </div>
        ) : (
          <div
            role="tabpanel"
            id="panel-abnt"
            aria-labelledby="tab-abnt"
            className="mt-3"
          >
            {capabilities ? (
              <dl className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="rounded-lg border border-white/10 bg-[#0E141F] p-2.5">
                  <dt className="text-[11px] text-slate-400">
                    receiverProfile
                  </dt>
                  <dd className="mt-0.5 font-mono text-slate-100">
                    {capabilities.receiverProfile}
                  </dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0E141F] p-2.5">
                  <dt className="text-[11px] text-slate-400">
                    availableVolatileMemory
                  </dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-sky-300">
                    {capabilities.availableVolatileMemory} MB
                  </dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0E141F] p-2.5">
                  <dt className="text-[11px] text-slate-400">
                    Players extras
                  </dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-slate-100">
                    HD: {capabilities.availableHDVideoPlayers} | UHD1:{' '}
                    {capabilities.availableUHD1VideoPlayers}
                  </dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0E141F] p-2.5">
                  <dt className="text-[11px] text-slate-400">
                    Tela e refresh
                  </dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-slate-100">
                    {capabilities.physicalScreenSize &&
                    capabilities.videoRefreshRate !== undefined
                      ? `${capabilities.physicalScreenSize.width}×${capabilities.physicalScreenSize.height} mm | ${capabilities.videoRefreshRate} Hz`
                      : 'N/A (Receptor externo)'}
                  </dd>
                </div>
                <div className="col-span-2 rounded-lg border border-white/10 bg-[#0E141F] p-2.5">
                  <dt className="text-[11px] text-slate-400">
                    recognitionModules
                  </dt>
                  <dd className="mt-0.5 font-mono text-slate-100">
                    {capabilities.recognitionModules.length > 0
                      ? capabilities.recognitionModules.join(', ')
                      : '[] (somente controle remoto)'}
                  </dd>
                </div>
                <div className="col-span-2 rounded-lg border border-white/10 bg-[#0E141F] p-2.5">
                  <dt className="text-[11px] text-slate-400">
                    sensoryEffectTypes
                  </dt>
                  <dd className="mt-0.5 font-mono text-slate-100">
                    {capabilities.sensoryEffectTypes.length > 0
                      ? capabilities.sensoryEffectTypes.join(', ')
                      : '[] (sem atuadores IoT)'}
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0E141F] p-3 text-xs text-slate-400">
                <ShieldAlert className="size-4 shrink-0" />
                <span>
                  Aguardando resposta de GET /tv3/platform-capabilities...
                </span>
              </div>
            )}
          </div>
        )}
      </section>
    </aside>
  )
}
