# Feature: Fase 1 — Fundação Normativa ABNT, Telemetria de Conteúdo e WebServices do Receptor

- **Data de Registro:** 2026-12-12
- **Responsável:** Gabriel Lineker
- **Status:** Concluído
- **Classificação de Risco (RBT):** Nível 2 (Contratos Tipados, Presets Normativos e Middleware Mockup REST)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run lint`

---

## 1. Visão Geral
Implementar a fundação normativa e de dados da PoC **AdaptiveDTV+ AI** (Subfases `1.1`, `1.2` e `1.3`):
1. Contratos TypeScript estritos da norma **ABNT NBR 25608:2025 / NBR 25609:2025** (`PlatformCapabilities`, `displayLayers`, erro `code: 107`), catálogo de metadados temporais da emissora e schema dos módulos do "quebra-cabeça" (`OrchestrationPlan`).
2. Presets normativos dos 3 perfis de receptor (`limited`, `medium`, `advanced`), middleware local no Vite servindo `GET /tv3/platform-capabilities` (validando `Accept-Version: 2.0`) e cliente HTTP desacoplado no frontend.
3. Curadoria dos fluxos de vídeo `.mp4` locais em `public/videos/` e estruturação de `src/data/broadcast-metadata.json` sincronizado por *timestamp*, além de `.env.example`.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não instalar nem integrar a SDK `@google/genai` nem implementar `POST /api/orchestrate` (escopo da Fase 2).
- [ ] Não implementar a interface visual da Bancada Broadcast, players Multiview ou janela externa `/?view=iot` (escopo da Fase 2).
- [x] Não commitar chaves reais (`.env.local`); os arquivos `public/videos/*.mp4` e `relatorios/` passaram a ser versionados no Git por decisão explícita da equipe em 2026-12-12 para facilitar o handoff da Fase 2.

## 3. UI/UX e Consistência Arquitetural
- Fase focada em contratos de domínio, dados e camada HTTP/middleware.
- Toda comunicação HTTP do frontend para `/tv3/platform-capabilities` deve ficar isolada em `src/services/tv3CapabilitiesService.ts` (zero chamadas `fetch` espalhadas em componentes).

## 4. Acessibilidade
- N/A nesta fase (nenhum componente visual novo entregue; preservada a estrutura existente).

## 5. Desempenho e Segurança
- Validação estrita de entradas `profile` na rota `GET /tv3/platform-capabilities` (allowlist `'limited' | 'medium' | 'advanced'`).
- `.env.example` contendo exclusivamente chaves vazias documentadas, sem segredos hardcoded.
- Revisão diferencial `@audit-fast` executada em 2026-12-12 sobre o delta (`vite.config.ts`, `.env.example`, `src/types/*`, `src/data/*`, `src/server/tv3MockPlugin.ts`, `src/services/*`, `tests/fase-1.test.ts`): **APROVADO (0 achados confirmados)** — allowlist estrita de `profile`, validação `Accept-Version: 2.0`, `URLSearchParams` no cliente HTTP, testes isolados em `127.0.0.1:0` com restauração de `globalThis.fetch`, zero `any`, zero `dangerouslySetInnerHTML` e nenhum segredo hardcoded ou prefixado com `VITE_`.
- [x] Auditoria Rápida (`@audit-fast`): Revisão concluída no escopo descrito sem vulnerabilidades confirmadas.

## 6. Arquivos Tocados
- `.env.example`
- `tsconfig.node.json` *(adicionados `resolveJsonModule` e `tests` em `include` para typecheck da suíte)*
- `vite.config.ts`
- `src/types/tv3.ts`
- `src/types/broadcast.ts`
- `src/types/orchestration.ts`
- `src/data/receiver-presets.ts`
- `src/data/broadcast-metadata.json`
- `src/server/tv3MockPlugin.ts`
- `src/services/tv3CapabilitiesService.ts`
- `src/services/broadcastMetadataService.ts`
- `tests/fase-1.test.ts` *(suíte RBT Nível 2 e 3 via `node:test`, zero dependências externas)*
- `.gitignore` *(atualizado em 2026-12-12 por decisão da equipe para versionar `relatorios/` e `public/videos/*.mp4`)*
- `public/videos/libertadores-2019-1080p.mp4` *(renomeado a partir do arquivo original da Libertadores 2019 e versionado no Git)*
- `public/videos/golchelsea720p.mp4` *(preservado como fallback e versionado no Git)*

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
|:---|:---|:---|
| Atributos opcionais exclusivos de `builtInDisplay` (`physicalScreenSize`, `videoRefreshRate`) | Médio | Tipar explicitamente como opcionais em `PlatformCapabilities` e omiti-los no preset `limited` (`setTopBox`) |
| Middleware customizado em `vite.config.ts` | Baixo | Testar respostas JSON `200` e erro `404` (`code: 107`) sem interferir no HMR do Vite |

## 8. Validação
- [x] Checkboxes das Subfases `1.1`, `1.2` e `1.3` e Tabela de Rastreamento atualizados em tempo real em `.agent/docs/plano-implementacao-poc.md`
- [x] `npx tsc -b --noEmit` e `npm run build` sem erros (exit 0)
- [x] `npm run lint` (`oxlint`) sem erros (0 erros, 1 aviso pré-existente em `src/components/ui/button.tsx`)
- [x] Suíte `node --test tests/fase-1.test.ts` (RBT Nível 2 e 3): 8/8 testes aprovados
- [x] Endpoint `GET /tv3/platform-capabilities` validado para `limited`, `medium`, `advanced`, erro `404` (`code: 107`) e `400`
- [x] Auditoria rápida `@audit-fast` registrada nesta especificação
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`
- [x] Relatório de sessão gerado em `relatorios/YYYY-MM/`

## 9. Procedimento de Rollback
1. Reverter os arquivos adicionados/alterados na seção 6 (`git checkout -- vite.config.ts tsconfig.node.json` e remover novos módulos em `src/types/`, `src/data/`, `src/server/`, `src/services/`, `.env.example` e `tests/fase-1.test.ts`).
2. Reexecutar `npx tsc -b --noEmit && npm run lint` para confirmar integridade.
