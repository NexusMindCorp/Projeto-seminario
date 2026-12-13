# Feature: Fase 2 — Orquestração Autônoma via IA, Máquina Ginga-HTML5 e Ecossistema Externo IoT

- **Data de Registro:** 2026-12-12
- **Responsável:** Gianlucca Paiva
- **Status:** Concluído (2026-12-13)
- **Classificação de Risco (RBT):** Nível 3 (Integração LLM Structured Outputs, Sincronização Multiview HTML5 e Mensageria Cross-Window)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint`

---

## 1. Visão Geral
Implementar o núcleo inteligente, interativo e visual da PoC **AdaptiveDTV+ AI** (Subfases `2.1`, `2.2`, `2.3` e `2.4`) sobre os contratos e presets entregues na Fase 1:
1. Endpoint `POST /api/orchestrate` no servidor local do Vite integrando Google Gemini (`@google/genai` com *Structured Outputs* JSON Schema), provedor alternativo opcional e motor determinístico local de contingência (com ADR prévio em `.agent/decisions/`).
2. Controlador e camada `displayLayers[video]` com adaptação real de fluxos `.mp4` locais (stream único econômico no perfil Limitado, *PiP* HD sincronizado no Médio e *Multiview Split/Dual* UHD no Avançado) + atalhos de salto temporal para demonstração.
3. Camada `displayLayers[graphics]` modular (cards táticos + módulos multimodais de Controle Remoto, Voz e Gestos) e **Bancada de Monitoramento Broadcast** com Inspetor Técnico dos 3 perfis.
4. Aplicação externa desacoplada da **Sala Inteligente (`/?view=iot`)** recebendo comandos de iluminação e climatização em tempo real via `BroadcastChannel('tv3-sensory-bus')`.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não integrar hardware IoT físico real nem reconhecimento biométrico/voz ponta a ponta complexo (frentes multimodal e sensorial demonstram encaixe modular e envio de comandos desacoplados).
- [ ] Não introduzir banco de dados ou backend separado fora do processo do Vite.
- [ ] Não expor `GEMINI_API_KEY` ou chaves de provedores no bundle cliente (`VITE_*` proibido para segredos).

## 3. UI/UX e Consistência Arquitetural
- Direção estética de **Bancada Técnica Broadcast / Ginga-HTML5** usando Tailwind CSS v4, `shadcn/ui` (`base-nova`) e fonte `Geist` com `tabular-nums` para telemetria (`MB`, `ms`, `Hz`, *timecode*), sem gradientes decorativos genéricos ("AI slop").
- Cobertura explícita dos **4 Estados Obrigatórios de UI**:
  1. `Loading / Pending` durante consulta de capacidades ou re-orquestração da IA (sem *layout shift*);
  2. `Empty` (orientação clara caso mídia local não esteja posicionada ou nenhum comando IoT tenha sido recebido na janela externa);
  3. `Error` semântico (`role="alert"`, `aria-live="polite"`) com ação de nova tentativa;
  4. `Success / Data` exibindo layout adaptado, telemetria e diagnóstico das peças encaixadas/bloqueadas.
- Botões de troca de perfil e disparo de cena protegidos contra submissão dupla enquanto houver requisição pendente.

## 4. Acessibilidade
- Labels explícitos e semânticos nos seletores de perfil e controles de mídia, foco visível (`:focus-visible`), contraste WCAG AA na bancada escura e suporte a navegação por teclado (`Tab`, `Enter`, `Space`, atalhos do módulo de controle remoto).

## 5. Desempenho e Segurança
- **Segurança (`security-policy.md`):** Chaves de API lidas exclusivamente no ambiente Node do middleware Vite; zero uso de `dangerouslySetInnerHTML`; validação estrita do schema retornado pela LLM antes de renderizar ou publicar no `BroadcastChannel` (cores hex e faixas numéricas de temperatura sanitizadas).
- **Desempenho:** Disparo de `POST /api/orchestrate` apenas em transições reais de `sceneEvent.id` ou troca de `profileId` (evitando *polling* ou chamadas a cada `timeupdate` do `<video>`).
- Revisão `@audit-fast` obrigatória ao concluir a fase.

## 6. Arquivos Tocados (Realizados)
- `.agent/decisions/ADR-002-orquestrador-gemini-fallback.md`
- `package.json` / `package-lock.json` (`@google/genai`)
- `vite.config.ts`
- `index.html`
- `src/server/orchestratorEngine.ts`
- `src/server/orchestratorMiddleware.ts`
- `src/services/orchestratorService.ts`
- `src/services/sensoryBusService.ts`
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/tv/VideoLayer.tsx`
- `src/components/tv/GraphicsLayer.tsx`
- `src/components/workbench/TechnicalInspector.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `src/components/iot/SmartRoomWindow.tsx`
- `src/App.tsx`
- `tests/fase-2-orchestrator.test.ts`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
|:---|:---|:---|
| Instabilidade, latência alta ou erro `429` na API do Gemini durante banca ao vivo | Alto | Timeout curto (~3.5s) + provedor alternativo opcional + fallback determinístico automático com badge transparente na UI |
| Dessincronização entre os 2 elementos `<video>` no modo PiP / Multiview | Médio | Sincronizar *play/pause*, `playbackRate` e `currentTime` a partir do player mestre e manter o 2º vídeo `muted` |
| Atributos ausentes em `setTopBox` (`physicalScreenSize`, `videoRefreshRate`) | Médio | Optional chaining e renderização condicional limpa (`N/A — Receptor Externo`) no Inspetor Técnico |

## 8. Validação
- [x] Checkboxes das Subfases `2.1`, `2.2`, `2.3` e `2.4` e Tabela de Rastreamento atualizados em tempo real em `.agent/docs/plano-implementacao-poc.md`
- [x] ADR criado e aprovado para adição de `@google/genai` (`ADR-002-orquestrador-gemini-fallback.md`, mantendo `node:test` sem dependência extra)
- [x] `npx tsc -b --noEmit && npm run build` sem erros
- [x] `npm run lint` (`oxlint`) sem erros (0 erros; apenas 1 aviso pré-existente em `button.tsx`)
- [x] Testes proporcionais ao nível RBT executados e aprovados (`node --test tests/*.test.ts` — 18/18 passando)
- [x] Auditoria rápida `@audit-fast` registrada nesta especificação
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`
- [x] Relatório de sessão gerado em `relatorios/2026-12/sessao-2026-12-13-fase-2-orquestracao-ia-ginga-iot.md`

### Registro da Auditoria Diferencial `@audit-fast` (2026-12-13)
- **Proteção de Segredos:** `GEMINI_API_KEY` e `ALT_LLM_*` lidos exclusivamente no processo Node via `loadEnv(mode, process.cwd(), '')` em `vite.config.ts`, sem prefixo `VITE_` e ausentes do bundle `dist/`.
- **Validação de Entrada & DoS (`POST /api/orchestrate`):** Método restrito a `POST` (`405`), limite de corpo de `64 KB` (`413`), validação de schema de entrada (`400`) e allowlist de protocolo (`https:` ou `http://localhost|127.0.0.1`) em `ALT_LLM_BASE_URL` contra SSRF.
- **Defesa contra Alucinação/Injeção de Saída da LLM:** `responseJsonSchema` com `additionalProperties: false` + pós-validação física (`sanitizarEAplicarLimitesHardware`) impondo tetos físicos de `platformCapabilities` (sem sobrescrever trade-offs de memória da IA), allowlist de enums, regex `#RRGGBB` para cor e faixas `0..100` / `16..30 °C`. `providerSource` e `latencyMs` atribuídos exclusivamente pelo servidor; `editorialSensoryHint` nunca enviado ao prompt da LLM; retry rápido em `503 UNAVAILABLE` e corte sensorial IoT sob memória crítica (`< 64 MB`).
- **DOM & Cross-Window:** Zero `dangerouslySetInnerHTML`; `window.open` ajustado para `noopener,noreferrer`; mensagens do `BroadcastChannel('tv3-sensory-bus')` e `localStorage` validadas por `isSensoryBusMessage` antes de aplicar estilos.
- **Achados `CONFIRMED` abertos:** Nenhum (`0`).
- **Itens `needs_validation` (fora do código):** Manter `.env.local` fora do Git e executar o servidor Vite apenas em ambiente local de apresentação (sem exposição pública direta à internet sem autenticação/rate-limit).

## 9. Procedimento de Rollback
1. Reverter os componentes e middlewares listados na seção 6 e remover `@google/genai` conforme procedimento de rollback do `ADR-002`.
2. Reexecutar `npm run build && npm run lint` confirmando retorno íntegro ao estado de handoff da Fase 1.
