# Relatório de Sessão — Fase 2 (Orquestração IA, Máquina Ginga-HTML5 e Sala IoT)

- **Data:** 2026-12-13
- **Responsável:** Gianlucca Paiva
- **Fase Concluída:** Fase 2 (`2.1`, `2.2`, `2.3` e `2.4`)
- **Especificação:** [`.agent/features/fase-2-orquestracao-ia-ginga-iot.md`](../../.agent/features/fase-2-orquestracao-ia-ginga-iot.md)
- **ADR Registrada:** [`.agent/decisions/ADR-002-orquestrador-gemini-fallback.md`](../../.agent/decisions/ADR-002-orquestrador-gemini-fallback.md)

---

## 1. Entregas Realizadas

### Subfase `2.1` — Motor de Orquestração IA (`POST /api/orchestrate`) e Resiliência Multi-Camada
- Redigida e aprovada a `ADR-002-orquestrador-gemini-fallback.md` com instalação oficial de `@google/genai` (e manutenção de `node:test` por YAGNI).
- Implementado `src/server/orchestratorEngine.ts` com `ORCHESTRATION_PLAN_JSON_SCHEMA`, `validarRequisicaoOrquestracao`, `montarPlanoDeterministico` (incluindo corte de IoT sob memória crítica `< 64 MB`), `montarPromptOrquestracao` (sem vazar `editorialSensoryHint`) e `sanitizarEAplicarLimitesHardware` (impondo apenas limites físicos reais).
- Implementado `src/server/orchestratorMiddleware.ts` (`pluginOrquestradorIA`, `orquestrarRequisicao`, `garantirOllamaLocalAtivo`) conectado ao `vite.config.ts` (`configureServer` + `configurePreviewServer`) com leitura exclusiva no Node de `LLM_PRIMARY` / `GEMINI_API_KEY` / `GEMINI_MODEL` (padrão `gemini-3.5-flash-lite`) / `ALT_LLM_*` via `loadEnv`, retry rápido em `503 UNAVAILABLE`, auto-start do Ollama local (`qwen2.5:3b`) no `npm run dev` e queda automática entre Camada 1 (`gemini_live`), Camada 2 (`alt_llm`) e Camada 3 (`deterministic_fallback`).
- Criado o cliente HTTP frontend `src/services/orchestratorService.ts` (`solicitarPlanoOrquestracao`) e a suíte automatizada `tests/fase-2-orchestrator.test.ts`.

### Subfase `2.2` — Runtime de Vídeo Adaptativo e Sincronização Multiview
- Implementado `src/hooks/useAdaptiveBroadcast.ts` (`useTransmissaoAdaptativa`) gerenciando troca de perfis (`GET /tv3/platform-capabilities`), slider dinâmico de memória volátil (`24–512 MB`), disparo controlado de `POST /api/orchestrate` apenas em transições reais, atalhos temporais e comandos multimodais.
- Implementado `src/components/tv/VideoLayer.tsx` (`CamadaVideo`) com adaptação real HTML5 (`single_saving` 1 player, `pip_hd` com 2º player sincronizado/mutado e alternância de foco, `multiview_uhd` split/dual), `loadedmetadata`/`canplay` sync e `secondaryOffsetSec <= startTimeSec` em `broadcast-metadata.json` (eliminando replay no futuro).

### Subfase `2.3` — Camada Gráfica Modular e Bancada Broadcast
- Implementado `src/components/tv/GraphicsLayer.tsx` (`CamadaGrafica`) acoplando dinamicamente `compact_card`, `expanded_tactical`, `full_broadcast_hud`, `aiHeadline`/`aiTacticalNote` e o módulo multimodal (`remote_only`, `voice`, `voice_and_gesture`).
- Implementados `src/components/workbench/TechnicalInspector.tsx` (`InspetorTecnico`) e `src/components/workbench/BroadcastWorkbench.tsx` (`BancadaTransmissao`) com seletor dos 3 perfis travado durante requisições, slider dinâmico de memória, diagnóstico transparente (`providerSource` + `latencyMs`), inspetor ampliado Entrada → JSON da IA, peças encaixadas vs. bloqueadas, telemetria ABNT tolerante a campos opcionais ausentes (`setTopBox`), histórico de decisões e os 4 estados obrigatórios de UI.

### Subfase `2.4` — Simulador Desacoplado de Atuadores da Sala (`/?view=iot`)
- Implementado `src/services/sensoryBusService.ts` (`publicarMensagemSensorial`, `assinarBarramentoSensorial`, `ehMensagemBarramentoSensorial`) sobre `BroadcastChannel('tv3-sensory-bus')` com snapshot inicial validado.
- Implementado `src/components/iot/SmartRoomWindow.tsx` (`JanelaSalaInteligente`: Lâmpada RGB, Ar-Condicionado, estado Standby com selo `providerSource` e log JSON cronológico) integrado via query `?view=iot` em `src/App.tsx`.

---

## 2. Validações Executadas
- `npx tsc -b --noEmit && npm run build`: **0 erros** (bundle gerado em `dist/`).
- `npm run lint` (`oxlint`): **0 erros** (apenas 1 aviso pré-existente em `src/components/ui/button.tsx`).
- `node --test tests/*.test.ts`: **18/18 testes aprovados** (Fase 1 + Fase 2.1 + Fase 2.4).
- Revisão diferencial de segurança `@audit-fast`: **0 achados `CONFIRMED` abertos** (ajustado `window.open` para `noopener,noreferrer`), registrada em `.agent/features/fase-2-orquestracao-ia-ginga-iot.md`.

---

## 3. Handoff para a Fase 3
- Toda a PoC está executável em processo único via `npm run dev` (com `LLM_PRIMARY=gemini` usando `gemini-3.5-flash-lite`, backup automático em Ollama local `qwen2.5:3b` auto-iniciado no `npm run dev` e Camada 3 determinística).
- Guia de setup para sincronização da equipe salvo em [`.agent/docs/guia-setup-ambiente.md`](../../.agent/docs/guia-setup-ambiente.md).
- Commit principal da Fase 2 publicado em `origin/main` (`af7bf8c`).
- Próximo passo: **Fase 3 (`3.1`)** — ensaio ponta a ponta dos 3 perfis lado a lado com `/?view=iot` e elaboração do roteiro cronometrado de 15 minutos em `.agent/docs/roteiro-apresentacao-seminario3.md`.
