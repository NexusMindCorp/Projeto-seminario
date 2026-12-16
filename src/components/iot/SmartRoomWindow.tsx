import {
  AirVent,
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
      label: 'GEMINI LIVE',
      className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    }
  }
  if (source === 'alt_llm') {
    return {
      label: 'ALT LLM',
      className: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    }
  }
  return {
    label: 'CONTINGÊNCIA',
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
      setMessages((prev) => [incoming, ...prev.slice(0, 14)])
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
  const providerBadge = latest
    ? formatarSeloProvedor(latest.providerSource)
    : null
  const glowStrong = aplicarAlphaHex(lampColor, lampIntensity, 28)
  const glowSoft = aplicarAlphaHex(lampColor, lampIntensity, 14)
  const borderGlow = aplicarAlphaHex(lampColor, lampIntensity, 40)

  return (
    <div className="min-h-screen bg-zinc-950 p-4 text-zinc-100">
      <div className="mx-auto flex max-w-md flex-col gap-4">
        {/* Cabeçalho da Janela Externa */}
        <header className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-sm font-semibold text-zinc-100">
                Sala Inteligente · Atuadores IoT
              </h1>
              <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                Canal: BroadcastChannel(&apos;{SENSORY_BUS_CHANNEL_NAME}&apos;)
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                channelSupported
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-red-500/40 bg-red-500/15 text-red-300'
              }`}
            >
              <Radio className="size-3" />
              {channelSupported ? 'ESCUTANDO' : 'INDISPONÍVEL'}
            </span>
          </div>
        </header>

        {/* Banner de Estado (Empty / Standby / Ativo) */}
        <section
          aria-live="polite"
          className={`rounded-xl border p-3 text-xs ${
            isActive
              ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-100'
              : 'border-zinc-800 bg-zinc-900/60 text-zinc-300'
          }`}
        >
          {!latest ? (
            <div className="flex items-center gap-2 text-zinc-400">
              <PowerOff className="size-4 shrink-0" />
              <span>
                Aguardando comando da janela principal do Receptor TV 3.0.
              </span>
            </div>
          ) : isActive && providerBadge ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-emerald-300">
                <span>MÓDULO SENSORIAL ATIVO ({latest.profileId.toUpperCase()})</span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold ${providerBadge.className}`}
                >
                  {providerBadge.label}
                </span>
              </div>
              <p className="font-semibold text-zinc-100">{latest.sceneTitle}</p>
              <p className="text-[11px] text-emerald-200/80">
                {latest.payload.reason}
              </p>
            </div>
          ) : providerBadge ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <PowerOff className="size-3.5" />
                  STANDBY ({latest.profileId.toUpperCase()})
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold ${providerBadge.className}`}
                >
                  {providerBadge.label}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                {latest.payload.reason}
              </p>
            </div>
          ) : null}
        </section>

        {/* Grid dos 2 Atuadores Físicos Simulados */}
        <section
          aria-label="Estado dos atuadores da sala"
          className="relative grid grid-cols-2 gap-3 overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-2 transition-all duration-500"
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
              className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                lampPattern === 'flash' || lampPattern === 'pulse'
                  ? 'animate-pulse'
                  : ''
              }`}
              style={{
                background: `radial-gradient(circle at 25% 45%, ${glowStrong} 0%, ${glowSoft} 42%, transparent 75%)`,
              }}
            />
          )}

          {/* Atuador 1: Lâmpada Inteligente RGB */}
          <div className="relative z-10 flex flex-col items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/85 p-4 text-center">
            <span className="font-mono text-[10px] font-semibold text-zinc-400 uppercase">
              Lâmpada RGB
            </span>

            <div className="relative my-4 flex size-20 items-center justify-center">
              {isActive && lampPattern === 'flash' && (
                <span
                  className="absolute inset-0 animate-ping rounded-full opacity-35"
                  style={{ backgroundColor: lampColor }}
                />
              )}
              <div
                className={`relative flex size-16 items-center justify-center rounded-full border transition-all duration-300 ${
                  isActive && lampPattern === 'pulse' ? 'animate-pulse' : ''
                }`}
                style={{
                  backgroundColor: isActive ? `${lampColor}33` : '#18181b',
                  borderColor: isActive ? lampColor : '#3f3f46',
                  boxShadow: isActive
                    ? `0 0 28px ${lampColor}88`
                    : 'none',
                }}
              >
                <Lightbulb
                  className="size-7 transition-colors"
                  style={{ color: isActive ? lampColor : '#71717a' }}
                />
              </div>
            </div>

            <div className="space-y-0.5 font-mono text-[11px] tabular-nums">
              <div className="font-semibold text-zinc-100">
                {isActive ? lampColor : 'STANDBY'}
              </div>
              <div className="text-[10px] text-zinc-400">
                {isActive
                  ? `${lampPattern.toUpperCase()} · ${lampIntensity}%`
                  : '0% · Desligada'}
              </div>
            </div>
          </div>

          {/* Atuador 2: Ar-Condicionado Smart */}
          <div className="relative z-10 flex flex-col items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/85 p-4 text-center">
            <span className="font-mono text-[10px] font-semibold text-zinc-400 uppercase">
              Ar-Condicionado
            </span>

            <div className="my-4 flex flex-col items-center">
              <AirVent
                className={`size-8 transition-colors ${
                  isActive
                    ? acMode === 'boost'
                      ? 'text-sky-400'
                      : acMode === 'cool'
                        ? 'text-cyan-400'
                        : 'text-emerald-400'
                    : 'text-zinc-600'
                }`}
              />
              <span className="mt-2 font-mono text-2xl font-bold tabular-nums text-zinc-100">
                {isActive ? `${acTemp}°C` : '--°C'}
              </span>
            </div>

            <div className="space-y-0.5 font-mono text-[11px]">
              <span
                className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  isActive
                    ? acMode === 'boost'
                      ? 'bg-sky-500/20 text-sky-300'
                      : acMode === 'cool'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-zinc-800 text-zinc-500'
                }`}
              >
                {isActive ? `MODO ${acMode}` : 'STANDBY'}
              </span>
            </div>
          </div>
        </section>

        {/* Log Cronológico das Mensagens JSON */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-zinc-300 uppercase">
              <Terminal className="size-3.5 text-sky-400" />
              Log JSON Recebido ({messages.length})
            </h2>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300 hover:bg-zinc-700"
              >
                <Trash2 className="size-2.5" />
                Limpar
              </button>
            )}
          </div>

          {messages.length === 0 ? (
            <p className="mt-2.5 text-xs text-zinc-500">
              Nenhuma mensagem JSON recebida no barramento ainda. Selecione o{' '}
              <strong className="text-zinc-300">Perfil 3 (Avançado)</strong> na
              janela da TV para disparar eventos sensoriais.
            </p>
          ) : (
            <div className="mt-2.5 max-h-[260px] space-y-2 overflow-y-auto pr-1">
              {messages.map((msg, index) => {
                const providerBadge = formatarSeloProvedor(msg.providerSource)
                return (
                <div
                  key={`${msg.timestampIso}-${index}`}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 p-2"
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={
                          msg.type === 'SENSORY_UPDATE'
                            ? 'font-semibold text-emerald-400'
                            : 'font-semibold text-amber-400'
                        }
                      >
                        {msg.type} · {msg.profileId.toUpperCase()}
                      </span>
                      <span
                        className={`rounded border px-1 py-0.2 text-[9px] font-semibold ${providerBadge.className}`}
                      >
                        {providerBadge.label}
                      </span>
                    </div>
                    <span className="tabular-nums">
                      {formatarHorario(msg.timestampIso)}
                    </span>
                  </div>
                  <pre className="overflow-x-auto font-mono text-[10px] leading-relaxed text-zinc-300">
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
        </section>
      </div>
    </div>
  )
}
