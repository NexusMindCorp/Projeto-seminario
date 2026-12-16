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
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      {/* Cabeçalho compacto de Estúdio Broadcast */}
      <header className="border-b border-white/10 bg-[#101622]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/10 text-sky-400">
              <RadioTower className="size-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-slate-100">
                  AdaptiveDTV+ AI
                </h1>
                <span className="rounded border border-white/10 bg-[#1B2434] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                  ABNT NBR 25608:2025
                </span>
              </div>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span>{state.manifest.matchTitle}</span>
                <span className="text-slate-600" aria-hidden="true">
                  —
                </span>
                <span>{state.manifest.competition}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenSmartRoom}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <ExternalLink className="size-3.5" />
            Abrir Sala Inteligente (Janela Externa)
          </button>
        </div>
      </header>

      {/* Grid Principal: Receptor TV 3.0 à esquerda + Inspetor Técnico à direita */}
      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="flex flex-col gap-4">
          {/* Console integrado do Receptor + Faixa Multimodal */}
          <div className="rounded-2xl border border-white/10 bg-[#101622] p-2 shadow-2xl">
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
              onPrefetchSceneById={state.prefetchSceneById}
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

            {/* Faixa compacta de estúdio: Módulo Multimodal integrado abaixo do receptor */}
            <section
              aria-label="Módulo Multimodal Ativo"
              className="mt-2 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-[#131A26] px-3.5 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Módulo multimodal
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#1B2434] px-2.5 py-1 text-[11px] font-medium text-slate-100">
                  {multimodalMode === 'remote_only' && (
                    <>
                      <TvMinimal className="size-3.5 text-slate-400" />
                      Controle remoto
                    </>
                  )}
                  {multimodalMode === 'voice' && (
                    <>
                      <Mic className="size-3.5 text-sky-400" />
                      Voz ativa
                    </>
                  )}
                  {multimodalMode === 'voice_and_gesture' && (
                    <>
                      <Hand className="size-3.5 text-emerald-400" />
                      Voz e gestos
                    </>
                  )}
                </span>

                <span
                  className="hidden h-4 w-px bg-white/10 sm:inline-block"
                  aria-hidden="true"
                />

                {multimodalMode === 'remote_only' && (
                  <button
                    type="button"
                    onClick={() =>
                      state.triggerMultimodalCommand('toggle_play', 'remote')
                    }
                    className="rounded-lg border border-white/10 bg-[#1B2434] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-white/25 hover:bg-[#232F44] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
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
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      Simular Voz: Alternar Foco
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        state.triggerMultimodalCommand('jump_goal', 'voice')
                      }
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      Simular Voz: Ir ao Gol
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        state.triggerMultimodalCommand('toggle_hud', 'voice')
                      }
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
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
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      Simular Voz: Alternar Ângulo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        state.triggerMultimodalCommand('jump_goal', 'voice')
                      }
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      Simular Voz: Ir ao Gol
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        state.triggerMultimodalCommand('toggle_hud', 'voice')
                      }
                      className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      {`Simular Voz: ${state.hudVisible ? 'Ocultar HUD' : 'Exibir HUD'}`}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        state.triggerMultimodalCommand('swap_focus', 'gesture')
                      }
                      className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      Simular Gesto: Trocar Foco
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        state.triggerMultimodalCommand('toggle_hud', 'gesture')
                      }
                      className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      Simular Gesto: Alternar HUD
                    </button>
                  </>
                )}
              </div>

              {state.lastMultimodalAction && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
                  <span
                    className="size-1.5 rounded-full bg-amber-400"
                    aria-hidden="true"
                  />
                  <span className="text-amber-300/90">
                    {state.lastMultimodalAction.channel === 'voice'
                      ? 'Voz'
                      : state.lastMultimodalAction.channel === 'gesture'
                        ? 'Gesto'
                        : 'D-Pad'}
                    :
                  </span>
                  <span className="font-mono text-[11px] text-amber-100">
                    {state.lastMultimodalAction.command}
                  </span>
                </span>
              )}
            </section>
          </div>

          {/* Barra de Atalhos Rápidos da Apresentação + Metadados da Cena */}
          <section className="rounded-xl border border-white/10 bg-[#131A26] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                <FastForward className="size-4 text-sky-400" />
                Atalhos da partida
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0F1520] px-2.5 py-1 text-xs text-slate-300">
                <Clock className="size-3.5 text-slate-400" />
                <span>Cena ativa: {state.activeScene.id}</span>
                <span className="font-mono tabular-nums text-slate-400">
                  ({state.activeScene.startTimeSec}s–
                  {state.activeScene.endTimeSec}s)
                </span>
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {state.manifest.quickJumps.map((jump) => {
                const isCurrent = state.activeScene.id === jump.sceneId
                return (
                  <button
                    key={jump.id}
                    type="button"
                    onClick={() => state.jumpToTime(jump.timeSec, true)}
                    onMouseEnter={() => state.prefetchSceneById(jump.sceneId)}
                    onFocus={() => state.prefetchSceneById(jump.sceneId)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isCurrent
                        ? 'border-sky-400/60 bg-[#1B2434] text-sky-100 shadow-xs'
                        : 'border-white/10 bg-[#0F1520] text-slate-300 hover:border-white/20 hover:bg-[#1B2434]'
                    }`}
                  >
                    {jump.label}{' '}
                    <span
                      className={`ml-1 font-mono text-[11px] tabular-nums ${
                        isCurrent ? 'text-sky-300' : 'text-slate-400'
                      }`}
                    >
                      {jump.timeSec}s
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Histórico recente de decisões de orquestração */}
            <div className="mt-4 border-t border-white/10 pt-3.5">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <History className="size-3.5 text-slate-400" />
                Últimas decisões da IA ({state.history.length})
              </h3>
              {state.history.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  Nenhuma decisão registrada ainda.
                </p>
              ) : (
                <div className="mt-2.5 space-y-1.5">
                  {state.history.slice(0, 4).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0F1520] px-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="rounded border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 text-[11px] font-medium text-sky-300">
                          {entry.profileId}
                        </span>
                        <span className="truncate font-medium text-slate-200">
                          {entry.sceneTitle}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span>{entry.videoLayout}</span>
                        <span className="text-slate-600" aria-hidden="true">
                          /
                        </span>
                        <span>{entry.providerSource}</span>
                        <span className="text-slate-600" aria-hidden="true">
                          /
                        </span>
                        <span className="font-mono tabular-nums text-slate-200">
                          {entry.latencyMs}ms
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            entry.sensoryEnabled
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-white/5 text-slate-400'
                          }`}
                        >
                          IoT {entry.sensoryEnabled ? 'ativo' : 'inativo'}
                        </span>
                      </div>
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
