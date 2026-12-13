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
    title: 'Perfil 1 · Limitado',
    subtitle: 'Set-Top Box · 38 MB · 0 Players Extras',
    badge: 'STB 4K',
  },
  {
    id: 'medium',
    title: 'Perfil 2 · Médio',
    subtitle: 'Smart TV 4K · 95 MB · 1 HD · Voz',
    badge: 'TV 4K',
  },
  {
    id: 'advanced',
    title: 'Perfil 3 · Avançado',
    subtitle: 'Smart TV 8K · 420 MB · 2 UHD1 · Voz/Gestos · IoT',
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
      className: 'border-zinc-700 bg-zinc-800 text-zinc-300',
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
      label: 'Provedor Alternativo',
      className: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    }
  }
  return {
    label: 'Contingência Local',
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
  const providerMeta = obterMetaProvedor(plan)

  return (
    <aside
      aria-label="Inspetor Técnico ABNT e Diagnóstico de Orquestração IA"
      className="flex flex-col gap-3"
    >
      {/* 1. Seletor dos 3 Perfis Normativos */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-200 uppercase">
            <Tv className="size-3.5 text-sky-400" />
            Perfil do Receptor (ABNT NBR 25609)
          </h2>
          <span className="font-mono text-[10px] text-zinc-500">
            Accept-Version: 2.0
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
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? 'border-sky-500 bg-sky-500/12 text-zinc-100'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">{option.title}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-zinc-400">
                    {option.subtitle}
                  </div>
                </div>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    active
                      ? 'bg-sky-500 text-zinc-950'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {option.badge}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. Simulação Dinâmica de Memória Volátil (ABNT NBR 25608) */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-200 uppercase">
            <SlidersHorizontal className="size-3.5 text-sky-400" />
            Simulação Dinâmica de Hardware
          </h2>
          {memoryOverrideMb !== null && (
            <button
              type="button"
              onClick={onClearMemoryOverride}
              className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300 hover:bg-zinc-700"
            >
              <RotateCcw className="size-2.5" />
              Resetar
            </button>
          )}
        </div>

        <div className="mt-2.5 space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor="volatile-memory-slider" className="text-zinc-300">
              Memória Volátil Disponível
            </label>
            <span className="font-mono font-semibold tabular-nums text-sky-300">
              {memoryOverrideMb ??
                baseCapabilities?.availableVolatileMemory ??
                0}{' '}
              MB
              {memoryOverrideMb !== null && (
                <span className="ml-1 text-[10px] text-amber-400">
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
            className="h-1.5 w-full cursor-pointer accent-sky-400"
          />
          <div className="flex justify-between font-mono text-[10px] text-zinc-500">
            <span>24 MB (Crítica)</span>
            <span>95 MB</span>
            <span>512 MB (Ampla)</span>
          </div>
        </div>
      </section>

      {/* Alertas de erro padronizados (Estado Error obrigatório) */}
      {(capabilitiesStatus === 'error' || orchestrationStatus === 'error') && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-500/50 bg-red-950/40 p-3 text-xs text-red-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <div className="flex-1 space-y-1.5">
              <p className="font-semibold text-red-100">
                Falha de Comunicação na Bancada
              </p>
              {capabilitiesError && <p>{capabilitiesError}</p>}
              {orchestrationError && <p>{orchestrationError}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {capabilitiesStatus === 'error' && (
                  <button
                    type="button"
                    onClick={onRetryCapabilities}
                    className="inline-flex items-center gap-1 rounded border border-red-400/50 bg-red-500/20 px-2.5 py-1 text-[11px] font-medium text-red-100 hover:bg-red-500/30"
                  >
                    <RefreshCw className="size-3" />
                    Tentar WebService Novamente
                  </button>
                )}
                {orchestrationStatus === 'error' && (
                  <button
                    type="button"
                    onClick={onRetryOrchestration}
                    className="inline-flex items-center gap-1 rounded border border-red-400/50 bg-red-500/20 px-2.5 py-1 text-[11px] font-medium text-red-100 hover:bg-red-500/30"
                  >
                    <RefreshCw className="size-3" />
                    Reexecutar Orquestração IA
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Diagnóstico da Orquestração IA ("Quebra-Cabeça") */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-200 uppercase">
            <Sparkles className="size-3.5 text-emerald-400" />
            Diagnóstico da IA
          </h2>
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${providerMeta.className}`}
            >
              {providerMeta.label}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
              {plan ? `${plan.latencyMs} ms` : '—'}
            </span>
          </div>
        </div>

        <p className="mt-2.5 min-h-[44px] rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5 text-xs leading-relaxed text-zinc-300">
          {plan
            ? plan.reasoning
            : 'Consultando capacidades do receptor e gerando plano modular...'}
        </p>

        {/* Peças Encaixadas vs Bloqueadas */}
        <div className="mt-3 grid grid-cols-1 gap-2.5">
          <div>
            <h3 className="font-mono text-[10px] font-semibold text-emerald-400 uppercase">
              Peças Encaixadas ({plan?.enabledPieces.length ?? 0})
            </h3>
            <ul className="mt-1.5 space-y-1">
              {(plan?.enabledPieces ?? []).map((piece) => (
                <li
                  key={piece}
                  className="flex items-center gap-1.5 text-[11px] text-zinc-200"
                >
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />
                  <span>{piece}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] font-semibold text-zinc-400 uppercase">
              Peças Bloqueadas ({plan?.blockedPieces.length ?? 0})
            </h3>
            {plan && plan.blockedPieces.length === 0 ? (
              <p className="mt-1 text-[11px] text-zinc-500">
                Nenhuma peça bloqueada — receptor com capacidade máxima.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {(plan?.blockedPieces ?? []).map((piece) => (
                  <li
                    key={piece}
                    className="flex items-center gap-1.5 text-[11px] text-zinc-400"
                  >
                    <Lock className="size-3 shrink-0 text-zinc-500" />
                    <span>{piece}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Controles técnicos de demonstração (Fallback & Erro 107) */}
        <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-800 pt-2.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-zinc-300">
            <input
              type="checkbox"
              checked={forceFallback}
              onChange={(e) => onToggleForceFallback(e.target.checked)}
              className="accent-amber-400"
            />
            Testar Contingência Local
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-zinc-300">
            <input
              type="checkbox"
              checked={simulateVersionError}
              onChange={(e) => onToggleSimulateVersionError(e.target.checked)}
              className="accent-red-400"
            />
            Simular Erro ABNT 107
          </label>
        </div>

        {/* Transparência Entrada -> Saída JSON da IA */}
        <details className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/80 p-3">
          <summary className="flex cursor-pointer items-center gap-1.5 font-mono text-xs font-semibold text-zinc-200 select-none">
            <Code2 className="size-3.5 text-sky-400" />
            Ver Entrada → JSON Gerado pela IA
          </summary>
          <div className="mt-3 space-y-3 font-mono text-[11px]">
            <div>
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                Entrada (sem editorialSensoryHint):
              </span>
              <pre className="mt-1.5 max-h-80 overflow-auto rounded-md border border-zinc-800/80 bg-black/70 p-2.5 leading-relaxed text-zinc-200">
                {JSON.stringify(lastAiInputSummary, null, 2)}
              </pre>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                Saída ({plan?.providerSource ?? 'pending'}):
              </span>
              <pre className="mt-1.5 max-h-[420px] overflow-auto rounded-md border border-zinc-800/80 bg-black/70 p-2.5 leading-relaxed text-emerald-300">
                {JSON.stringify(plan, null, 2)}
              </pre>
            </div>
          </div>
        </details>
      </section>

      {/* 3. Resumo de platformCapabilities (ABNT NBR 25608:2025) */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
        <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-200 uppercase">
          <Cpu className="size-3.5 text-amber-400" />
          Telemetria platformCapabilities
        </h2>

        {capabilities ? (
          <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
            <div>
              <dt className="font-mono text-[10px] text-zinc-500">PERFIL</dt>
              <dd className="font-mono text-zinc-200">
                {capabilities.receiverProfile}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-zinc-500">
                MEMÓRIA VOLÁTIL
              </dt>
              <dd className="font-mono tabular-nums text-zinc-200">
                {capabilities.availableVolatileMemory} MB
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-zinc-500">
                PLAYERS EXTRAS
              </dt>
              <dd className="font-mono tabular-nums text-zinc-200">
                HD: {capabilities.availableHDVideoPlayers} · UHD1:{' '}
                {capabilities.availableUHD1VideoPlayers}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-zinc-500">
                TELA / REFRESH
              </dt>
              <dd className="font-mono tabular-nums text-zinc-200">
                {capabilities.physicalScreenSize &&
                capabilities.videoRefreshRate !== undefined
                  ? `${capabilities.physicalScreenSize.width}×${capabilities.physicalScreenSize.height}mm · ${capabilities.videoRefreshRate} Hz`
                  : 'N/A — Receptor Externo'}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="font-mono text-[10px] text-zinc-500">
                RECOGNITION MODULES
              </dt>
              <dd className="mt-0.5 font-mono text-zinc-200">
                {capabilities.recognitionModules.length > 0
                  ? capabilities.recognitionModules.join(', ')
                  : '[] (somente controle remoto)'}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="font-mono text-[10px] text-zinc-500">
                SENSORY EFFECT TYPES
              </dt>
              <dd className="mt-0.5 font-mono text-zinc-200">
                {capabilities.sensoryEffectTypes.length > 0
                  ? capabilities.sensoryEffectTypes.join(', ')
                  : '[] (sem atuadores IoT)'}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-500">
            <ShieldAlert className="size-4" />
            <span>Aguardando resposta de GET /tv3/platform-capabilities...</span>
          </div>
        )}
      </section>
    </aside>
  )
}
