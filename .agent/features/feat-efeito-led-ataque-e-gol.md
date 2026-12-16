# Feature: Sincronismo Visual do LED IoT (Vermelho Firme no Ataque → Pulso no Gol)

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Diretriz de Prompt IoT, Fallback Editorial e Animação CSS do LED)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.11`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
Tornar perceptível na Sala Inteligente (`/?view=iot`) a progressão visual entre ataque perigoso e gol:
- Durante **ataque/pressão (`attack_buildup`)**: o LED acende em **vermelho firme** (`#EF4444`, padrão `steady`).
- No **clímax do gol (`goal_climax`)**: o LED passa a **pulsar ritmicamente** (`animate-led-goal` a cada `0,68 s` no padrão `flash`, aplicado simultaneamente ao núcleo da luminária, feixe radial e halo da sala).

## 2. Não-Objetivos (Non-Goals)
- [ ] Não adicionar dependências de animação externas (usar apenas CSS `@keyframes` nativo em `src/index.css`).
- [ ] Não alterar a trava física de segurança (`sensoryEffectTypes: []` ou memória `< 64 MB` continuam em `STANDBY`).

## 3. UI/UX e Consistência Arquitetural
- Keyframes `.animate-led-goal` (`0.68s`) para `flash` e `.animate-led-breathe` (`1.6s`) para `pulse` em `src/index.css`, automaticamente desativados em `@media (prefers-reduced-motion: reduce)`.
- `SmartRoomWindow.tsx` aplica as classes à cúpula, ao feixe interno e ao halo ambiente para criar o efeito realista de LED pulsando na sala durante o gol.
- `orchestratorEngine.ts` orienta a LLM a usar vermelho firme (`steady`) em `attack_buildup` e padrão pulsante (`flash`/`pulse`) em `goal_climax`; `broadcast-metadata.json` (`scene-07`) alinhado com `#EF4444` `steady`.

## 4. Acessibilidade
- Respeito integral a `@media (prefers-reduced-motion: reduce)` já presente em `src/index.css`.

## 5. Desempenho e Segurança
- Animações CSS puras (`opacity`, `transform`, `filter`) aceleradas por GPU, sem timers JS extras.
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/index.css`, `src/components/iot/SmartRoomWindow.tsx`, `src/server/orchestratorEngine.ts` e `src/data/broadcast-metadata.json` — **0 achados `CONFIRMED`** (animações CSS puras respeitando `prefers-reduced-motion`, `editorialSensoryHint` segue isolado fora do prompt da LLM, `#EF4444` validado, zero `dangerouslySetInnerHTML`, zero segredo exposto).

## 6. Arquivos Tocados
- `src/index.css`
- `src/components/iot/SmartRoomWindow.tsx`
- `src/server/orchestratorEngine.ts`
- `src/data/broadcast-metadata.json`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Conflito com testes de `scene-08` (`#DC2626`, `flash`) | Baixo | Alteração de hint apenas em `scene-07` (`attack_buildup`), preservando `scene-08` intacta |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] Regressão `node --test tests/*.test.ts` (24/24 aprovados)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os 4 arquivos listados na seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint`.
