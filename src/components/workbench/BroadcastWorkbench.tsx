import {
  Clock,
  ExternalLink,
  FastForward,
  Hand,
  History,
  Mic,
  RadioTower,
  TvMinimal,
} from 'lucide-react'
import { useTransmissaoAdaptativa } from '../../hooks/useAdaptiveBroadcast.ts'
import { CamadaGrafica } from '../tv/GraphicsLayer.tsx'
import { PostMatchStatsOverlay } from '../tv/PostMatchStatsOverlay.tsx'
import { CamadaVideo } from '../tv/VideoLayer.tsx'
import { InspetorTecnico } from './TechnicalInspector.tsx'

export function BancadaTransmissao() {
  const state = useTransmissaoAdaptativa()
  const multimodalMode = state.plan?.multimodalMode ?? 'remote_only'

  const handleOpenSmartRoom = () => {
    window.open(
      '/?view=iot',
      'tv3-iot-room',
      'width=480,height=720,noopener,noreferrer',
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Cabeçalho compacto de Estúdio Broadcast */}
      <header className="border-b border-zinc-800/90 bg-zinc-900/60">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-400">
              <RadioTower className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
                  AdaptiveDTV+ AI
                </h1>
                <span className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                  ABNT NBR 25608:2025
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                {state.manifest.matchTitle} · {state.manifest.competition}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenSmartRoom}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <ExternalLink className="size-3.5" />
            Abrir Sala Inteligente (Janela Externa)
          </button>
        </div>
      </header>

      {/* Grid Principal: Receptor TV 3.0 à esquerda + Inspetor Técnico à direita */}
      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="flex flex-col gap-4">
          <CamadaVideo
            manifest={state.manifest}
            activeScene={state.activeScene}
            plan={state.plan}
            primaryVideoRef={state.primaryVideoRef}
            currentTimeSec={state.currentTimeSec}
            durationSec={state.durationSec}
            isPlaying={state.isPlaying}
            swappedAngles={state.swappedAngles}
            replayAngleIndex={state.replayAngleIndex}
            hudVisible={state.hudVisible}
            onToggleHud={state.toggleHud}
            onTimeUpdate={state.handleVideoTimeUpdate}
            onLoadedMetadata={state.setDurationSec}
            onPlayStateChange={state.setIsPlaying}
            onEnded={state.handleVideoEnded}
            onTogglePlayPause={state.togglePlayPause}
            onSwapAngles={state.toggleSwapAngles}
            onCycleReplayAngle={state.cycleReplayAngle}
            postMatchOverlay={
              state.showPostMatchStats ? (
                <PostMatchStatsOverlay
                  summary={state.manifest.finalMatchSummary}
                  graphicsMode={state.plan?.graphicsMode ?? 'compact_card'}
                  profileId={state.profileId}
                  availableVolatileMemoryMb={
                    state.capabilities?.availableVolatileMemory
                  }
                  onReplay={state.replayFromStart}
                  onDismiss={state.dismissPostMatchStats}
                />
              ) : null
            }
          >
            <CamadaGrafica
              activeScene={state.activeScene}
              plan={state.plan}
              isLoading={state.orchestrationStatus === 'loading'}
              isPlanSynced={state.isPlanSynced}
            />
          </CamadaVideo>

          {/* Faixa compacta de estúdio: Módulo Multimodal Ativo fora do palco de vídeo */}
          <section
            aria-label="Módulo Multimodal Ativo"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">
                Módulo Multimodal Ativo
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-zinc-700 bg-zinc-950/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-200">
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

              <span className="h-3.5 w-px bg-zinc-700" aria-hidden="true" />

              {multimodalMode === 'remote_only' && (
                <button
                  type="button"
                  onClick={() =>
                    state.triggerMultimodalCommand('toggle_play', 'remote')
                  }
                  className="rounded border border-zinc-700 bg-zinc-800/90 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  Simular D-Pad: Play/Pause
                </button>
              )}

              {multimodalMode === 'voice' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('swap_focus', 'voice')
                    }
                    className="rounded border border-sky-500/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Simular Voz: Alternar Foco
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('jump_goal', 'voice')
                    }
                    className="rounded border border-sky-500/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Simular Voz: Ir ao Gol
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('toggle_hud', 'voice')
                    }
                    className="rounded border border-sky-500/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    {`Simular Voz: ${state.hudVisible ? 'Ocultar HUD' : 'Exibir HUD'}`}
                  </button>
                </>
              )}

              {multimodalMode === 'voice_and_gesture' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('cycle_angle', 'voice')
                    }
                    className="rounded border border-sky-500/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Simular Voz: Alternar Ângulo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('jump_goal', 'voice')
                    }
                    className="rounded border border-sky-500/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Simular Voz: Ir ao Gol
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('toggle_hud', 'voice')
                    }
                    className="rounded border border-sky-500/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    {`Simular Voz: ${state.hudVisible ? 'Ocultar HUD' : 'Exibir HUD'}`}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('swap_focus', 'gesture')
                    }
                    className="rounded border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-emerald-400"
                  >
                    Simular Gesto: Trocar Foco
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('toggle_hud', 'gesture')
                    }
                    className="rounded border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-emerald-400"
                  >
                    Simular Gesto: Alternar HUD
                  </button>
                </>
              )}
            </div>

            {state.lastMultimodalAction && (
              <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                [{state.lastMultimodalAction.channel.toUpperCase()}]{' '}
                {state.lastMultimodalAction.command}
              </span>
            )}
          </section>

          {/* Barra de Atalhos Rápidos da Apresentação + Metadados da Cena */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-200 uppercase">
                <FastForward className="size-3.5 text-sky-400" />
                Atalhos de Cena (Metadados da Emissora)
              </h2>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-zinc-400">
                <Clock className="size-3" />
                Cena ativa: {state.activeScene.id} (
                {state.activeScene.startTimeSec}s–{state.activeScene.endTimeSec}
                s)
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {state.manifest.quickJumps.map((jump) => {
                const isCurrent = state.activeScene.id === jump.sceneId
                return (
                  <button
                    key={jump.id}
                    type="button"
                    onClick={() => state.jumpToTime(jump.timeSec, true)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isCurrent
                        ? 'border-sky-500 bg-sky-500/20 text-sky-100'
                        : 'border-zinc-700 bg-zinc-950/80 text-zinc-300 hover:border-zinc-500 hover:bg-zinc-800'
                    }`}
                  >
                    {jump.label}{' '}
                    <span className="ml-1 font-mono text-[10px] tabular-nums text-zinc-400">
                      {jump.timeSec}s
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Histórico recente de decisões de orquestração */}
            <div className="mt-3.5 border-t border-zinc-800 pt-3">
              <h3 className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-zinc-400 uppercase">
                <History className="size-3" />
                Últimas Decisões de Orquestração ({state.history.length})
              </h3>
              {state.history.length === 0 ? (
                <p className="mt-1.5 text-xs text-zinc-500">
                  Nenhuma decisão registrada ainda.
                </p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {state.history.slice(0, 4).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1.5 font-mono text-[11px]"
                    >
                      <span className="text-zinc-200">
                        [{entry.profileId.toUpperCase()}] {entry.sceneTitle}
                      </span>
                      <span className="tabular-nums text-zinc-400">
                        {entry.videoLayout} · {entry.providerSource} ·{' '}
                        {entry.latencyMs}ms · IoT:{' '}
                        {entry.sensoryEnabled ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Coluna Direita: Inspetor Técnico */}
        <InspetorTecnico
          profileId={state.profileId}
          capabilities={state.capabilities}
          baseCapabilities={state.baseCapabilities}
          memoryOverrideMb={state.memoryOverrideMb}
          onChangeMemoryOverrideMb={state.setMemoryOverrideMb}
          onClearMemoryOverride={state.clearMemoryOverride}
          lastAiInputSummary={state.lastAiInputSummary}
          capabilitiesStatus={state.capabilitiesStatus}
          capabilitiesError={state.capabilitiesError}
          simulateVersionError={state.simulateVersionError}
          onToggleSimulateVersionError={state.setSimulateVersionError}
          onRetryCapabilities={state.retryCapabilities}
          plan={state.plan}
          orchestrationStatus={state.orchestrationStatus}
          orchestrationError={state.orchestrationError}
          onRetryOrchestration={state.retryOrchestration}
          forceFallback={state.forceFallback}
          onToggleForceFallback={state.setForceFallback}
          isBusy={state.isBusy}
          onSelectProfile={state.selectProfile}
        />
      </main>
    </div>
  )
}
