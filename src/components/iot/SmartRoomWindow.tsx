import {
  AirVent,
  ChevronDown,
  Lightbulb,
  PowerOff,
  Radio,
  Terminal,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  assinarBarramentoSensorial,
  lerUltimaMensagemSensorial,
  SENSORY_BUS_CHANNEL_NAME,
  suportaBroadcastChannel,
} from '../../services/sensoryBusService.ts'
import type { SensoryBusMessage } from '../../types/orchestration.ts'

function formatarHorario(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return '--:--:--'
  }
  return date.toLocaleTimeString('pt-BR', { hour12: false })
}

function formatarSeloProvedor(source: SensoryBusMessage['providerSource']): {
  label: string
  className: string
} {
  if (source === 'gemini_live') {
    return {
      label: 'Gemini Live',
      className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    }
  }
  if (source === 'alt_llm') {
    return {
      label: 'Alt LLM',
      className: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    }
  }
  return {
    label: 'Contingência',
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  }
}

function aplicarAlphaHex(
  cor: string,
  intensidade: number,
  maximoPct: number,
): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(cor)) {
    return cor
  }
  const clamped = Math.max(0, Math.min(100, intensidade))
  const alpha = Math.round((clamped / 100) * (maximoPct / 100) * 255)
  return `${cor}${alpha.toString(16).padStart(2, '0')}`
}

export function JanelaSalaInteligente() {
  const [messages, setMessages] = useState<SensoryBusMessage[]>(() => {
    const initial = lerUltimaMensagemSensorial()
    return initial ? [initial] : []
  })
  const channelSupported = suportaBroadcastChannel()

  useEffect(() => {
    const unsubscribe = assinarBarramentoSensorial((incoming) => {
      setMessages((prev) => {
        const currentLatest = prev[0]
        if (
          currentLatest &&
          currentLatest.timestampIso === incoming.timestampIso &&
          currentLatest.sceneId === incoming.sceneId &&
          currentLatest.profileId === incoming.profileId
        ) {
          return prev
        }
        return [incoming, ...prev.slice(0, 14)]
      })
    })
    return unsubscribe
  }, [])

  const latest = messages[0] ?? null
  const isActive = Boolean(
    latest && latest.type === 'SENSORY_UPDATE' && latest.payload.enabled,
  )

  const lampColor = isActive && latest ? latest.payload.lightColorHex : '#334155'
  const lampIntensity = isActive && latest ? latest.payload.lightIntensity : 0
  const lampPattern = isActive && latest ? latest.payload.lightPattern : 'steady'
  const acTemp = isActive && latest ? latest.payload.targetTemperatureC : 23
  const acMode = isActive && latest ? latest.payload.acMode : 'eco'
  const acPositionPct = Math.max(0, Math.min(100, ((acTemp - 16) / 14) * 100))
  const providerBadge = latest
    ? formatarSeloProvedor(latest.providerSource)
    : null
  const glowStrong = aplicarAlphaHex(lampColor, lampIntensity, 28)
  const glowSoft = aplicarAlphaHex(lampColor, lampIntensity, 14)
  const beamCore = aplicarAlphaHex(lampColor, lampIntensity, 46)
  const beamMid = aplicarAlphaHex(lampColor, lampIntensity, 18)
  const borderGlow = aplicarAlphaHex(lampColor, lampIntensity, 40)

  return (
    <div className="min-h-screen bg-[#0B0F17] p-4 text-slate-100">
      <div className="mx-auto flex max-w-md flex-col gap-4">
        {/* Cabeçalho da Janela Externa */}
        <header className="rounded-xl border border-white/10 bg-[#131A26] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-sm font-semibold text-slate-100">
                Sala inteligente — Atuadores IoT
              </h1>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Canal:{' '}
                <span className="font-mono">
                  BroadcastChannel(&apos;{SENSORY_BUS_CHANNEL_NAME}&apos;)
                </span>
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium ${
                channelSupported
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
              }`}
            >
              <Radio className="size-3" />
              {channelSupported ? 'Escutando' : 'Indisponível'}
            </span>
          </div>
        </header>

        {/* Banner de Estado (Empty / Standby / Ativo) */}
        <section
          aria-live="polite"
          className={`rounded-xl border p-3.5 text-xs ${
            isActive
              ? 'border-emerald-500/45 bg-emerald-950/30 text-emerald-100'
              : 'border-white/10 bg-[#131A26] text-slate-300'
          }`}
        >
          {!latest ? (
            <div className="flex items-center gap-2 text-slate-400">
              <PowerOff className="size-4 shrink-0" />
              <span>
                Aguardando comando da janela principal do Receptor TV 3.0.
              </span>
            </div>
          ) : isActive && providerBadge ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-300">
                <span className="font-medium">
                  Módulo sensorial ativo ({latest.profileId})
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${providerBadge.className}`}
                >
                  {providerBadge.label}
                </span>
              </div>
              <p className="font-semibold text-slate-100">{latest.sceneTitle}</p>
              <p className="text-[11px] text-emerald-200/80">
                {latest.payload.reason}
              </p>
            </div>
          ) : providerBadge ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
                  <PowerOff className="size-3.5" />
                  Standby ({latest.profileId})
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${providerBadge.className}`}
                >
                  {providerBadge.label}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {latest.payload.reason}
              </p>
            </div>
          ) : null}
        </section>

        {/* Grid dos 2 Atuadores Físicos Simulados */}
        <section
          aria-label="Estado dos atuadores da sala"
          className={`relative grid grid-cols-2 gap-3 overflow-hidden rounded-2xl border border-white/10 bg-[#0E141F] p-2.5 transition-all ${
            lampPattern === 'flash' ? 'duration-75' : 'duration-150'
          }`}
          style={
            isActive
              ? {
                  borderColor: borderGlow,
                  boxShadow: `0 0 ${Math.round(14 + (lampIntensity / 100) * 26)}px ${glowSoft}`,
                }
              : undefined
          }
        >
          {isActive && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity ${
                lampPattern === 'flash'
                  ? 'animate-led-goal duration-75'
                  : lampPattern === 'pulse'
                    ? 'animate-led-breathe duration-150'
                    : 'duration-150'
              }`}
              style={{
                background: `radial-gradient(circle at 25% 45%, ${glowStrong} 0%, ${glowSoft} 42%, transparent 75%)`,
              }}
            />
          )}

          {/* Atuador 1: Luminária Inteligente RGB */}
          <div className="relative z-10 flex flex-col items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-[#131A26] p-4 text-center">
            {/* Feixe radial interno da luminária proporcional à intensidade */}
            {isActive && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-all ${
                  lampPattern === 'flash'
                    ? 'animate-led-goal duration-75'
                    : lampPattern === 'pulse'
                      ? 'animate-led-breathe duration-150'
                      : 'duration-150'
                }`}
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${beamCore} 0%, ${beamMid} 38%, transparent 72%)`,
                }}
              />
            )}

            <span className="relative z-10 text-xs font-semibold text-slate-300">
              Lâmpada RGB
            </span>

            {/* Visual de luminária/arandela com cúpula e anel luminoso */}
            <div className="relative z-10 my-4 flex flex-col items-center">
              <div
                aria-hidden="true"
                className="h-2 w-8 rounded-t-md border border-b-0 border-white/15 bg-[#1B2434]"
              />
              <div className="relative flex size-20 items-center justify-center">
                {isActive && lampPattern === 'flash' && (
                  <span
                    className="absolute inset-0 animate-ping rounded-full opacity-35"
                    style={{ backgroundColor: lampColor }}
                  />
                )}
                <div
                  className={`relative flex size-16 items-center justify-center rounded-full border-2 transition-all ${
                    lampPattern === 'flash' ? 'duration-75' : 'duration-150'
                  } ${
                    isActive && lampPattern === 'flash'
                      ? 'animate-led-goal'
                      : isActive && lampPattern === 'pulse'
                        ? 'animate-led-breathe'
                        : ''
                  }`}
                  style={{
                    backgroundColor: isActive
                      ? aplicarAlphaHex(lampColor, lampIntensity, 22)
                      : '#1B2434',
                    borderColor: isActive ? lampColor : 'rgba(255,255,255,0.14)',
                    boxShadow: isActive
                      ? `0 0 ${Math.round(12 + (lampIntensity / 100) * 22)}px ${aplicarAlphaHex(lampColor, lampIntensity, 60)}, inset 0 0 12px ${aplicarAlphaHex(lampColor, lampIntensity, 35)}`
                      : 'none',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 rounded-full border"
                    style={{
                      borderColor: isActive
                        ? aplicarAlphaHex(lampColor, lampIntensity, 45)
                        : 'rgba(255,255,255,0.06)',
                    }}
                  />
                  <Lightbulb
                    className="relative size-6 transition-colors"
                    style={{ color: isActive ? lampColor : '#64748b' }}
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 space-y-1">
              <div className="font-mono text-xs font-semibold text-slate-100">
                {isActive ? lampColor : 'Standby'}
              </div>
              <div className="font-mono text-[11px] tabular-nums text-slate-400">
                {isActive
                  ? `${lampPattern} | ${lampIntensity}%`
                  : '0% | Desligada'}
              </div>
            </div>
          </div>

          {/* Atuador 2: Ar-Condicionado Smart + Barra Térmica */}
          <div className="relative z-10 flex flex-col items-center justify-between rounded-xl border border-white/10 bg-[#131A26] p-4 text-center">
            <span className="text-xs font-semibold text-slate-300">
              Ar-condicionado
            </span>

            <div className="my-3 flex w-full flex-col items-center">
              <AirVent
                className={`size-8 transition-colors ${
                  isActive
                    ? acMode === 'boost'
                      ? 'text-sky-400'
                      : acMode === 'cool'
                        ? 'text-cyan-400'
                        : 'text-emerald-400'
                    : 'text-slate-500'
                }`}
              />
              <span className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-100">
                {isActive ? `${acTemp} °C` : '-- °C'}
              </span>

              {/* Barra visual de escala térmica (16 °C – 30 °C) */}
              <div className="mt-3 w-full px-1">
                <div className="relative h-2 w-full rounded-full border border-white/10 bg-[#0B0F17]">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-sky-400 via-cyan-400 to-amber-400 opacity-90'
                        : 'bg-slate-700 opacity-30'
                    }`}
                    style={{ width: `${isActive ? acPositionPct : 0}%` }}
                  />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#131A26] bg-slate-100 shadow transition-all duration-150"
                      style={{ left: `${acPositionPct}%` }}
                    />
                  )}
                </div>
                <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-slate-400">
                  <span>16 °C</span>
                  <span>30 °C</span>
                </div>
              </div>
            </div>

            <div className="pt-1">
              <span
                className={`inline-block rounded border px-2.5 py-0.5 text-[11px] font-medium ${
                  isActive
                    ? acMode === 'boost'
                      ? 'border-sky-400/40 bg-sky-500/20 text-sky-300'
                      : acMode === 'cool'
                        ? 'border-cyan-400/40 bg-cyan-500/20 text-cyan-300'
                        : 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-[#1B2434] text-slate-400'
                }`}
              >
                {isActive ? `Modo ${acMode}` : 'Standby'}
              </span>
            </div>
          </div>
        </section>

        {/* Log Cronológico Colapsável das Mensagens JSON */}
        <details className="group rounded-xl border border-white/10 bg-[#131A26] p-3.5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-slate-200 select-none focus-visible:outline-2 focus-visible:outline-sky-400">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="size-3.5 text-sky-400" />
              Log JSON recebido
              <span className="rounded-full border border-white/10 bg-[#1B2434] px-2 py-0.5 font-mono text-[10px] tabular-nums text-sky-300">
                {messages.length}
              </span>
            </span>
            <ChevronDown className="size-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>

          <div className="mt-3 border-t border-white/10 pt-3">
            {messages.length > 0 && (
              <div className="mb-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#1B2434] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-white/20 hover:bg-[#232E42] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <Trash2 className="size-3" />
                  Limpar
                </button>
              </div>
            )}

            {messages.length === 0 ? (
              <p className="text-xs text-slate-400">
                Nenhuma mensagem JSON recebida no barramento ainda. Selecione o{' '}
                <strong className="text-slate-200">Perfil 3 (Avançado)</strong>{' '}
                na janela da TV para disparar eventos sensoriais.
              </p>
            ) : (
              <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                {messages.map((msg, index) => {
                  const msgProviderBadge = formatarSeloProvedor(
                    msg.providerSource,
                  )
                  return (
                    <div
                      key={`${msg.timestampIso}-${index}`}
                      className="rounded-lg border border-white/10 bg-[#0B0F17] p-2.5"
                    >
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono font-semibold ${
                              msg.type === 'SENSORY_UPDATE'
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }`}
                          >
                            {msg.type} ({msg.profileId})
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${msgProviderBadge.className}`}
                          >
                            {msgProviderBadge.label}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums">
                          {formatarHorario(msg.timestampIso)}
                        </span>
                      </div>
                      <pre className="overflow-x-auto font-mono text-[10px] leading-relaxed text-slate-300">
                        {JSON.stringify(
                          {
                            providerSource: msg.providerSource,
                            sceneId: msg.sceneId,
                            enabled: msg.payload.enabled,
                            lightColorHex: msg.payload.lightColorHex,
                            lightPattern: msg.payload.lightPattern,
                            lightIntensity: msg.payload.lightIntensity,
                            targetTemperatureC: msg.payload.targetTemperatureC,
                            acMode: msg.payload.acMode,
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </details>
      </div>
    </div>
  )
}
