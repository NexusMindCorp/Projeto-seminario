# Feature: Sincronia Imediata dos Atuadores IoT (Prefetch Compartilhado 6.5s e Resposta Rápida)

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Orquestração Assíncrona, Reaproveitamento de Promises em Voo e Mensageria IoT)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.10`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
Eliminar o atraso percebido na Lâmpada RGB e no Ar-Condicionado da Sala Inteligente (`/?view=iot`) durante os momentos de gol. Como a janela de *prefetch* anterior era curta (`3.0 s`) e o hook não reaproveitava *promises* em voo, ao cruzar o timestamp do gol (`10s`, `67s`, `119s`) uma segunda requisição `POST /api/orchestrate` era iniciada do zero, atrasando `publicarMensagemSensorial` em `1,5–3,5 s`.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não falsificar comandos IoT usando `editorialSensoryHint` antes da decisão real da IA (manter 100% da síntese autônoma do Gemini/Ollama/Contingência).
- [ ] Não disparar requisições em massa para todas as cenas no startup (evitar *rate limit* `429`).

## 3. UI/UX e Consistência Arquitetural
- **Janela de *lookahead* ampliada para `6,5 s` + reaproveitamento de *promise* em voo (`prefetchPromisesRef`):** ao entrar no gol durante reprodução contínua, o plano da IA já está em cache (disparo IoT em `< 1 ms`) ou é aproveitado da requisição em andamento sem reiniciar do zero.
- **Pré-aquecimento oportunístico em atalhos (`onMouseEnter` / `onFocus`):** ao apontar para um botão de atalho de cena (ex.: *Disparar Momento do Gol*), inicia o *prefetch* daquela cena específica antes do clique.
- **Resposta visual ágil na Sala IoT (`SmartRoomWindow.tsx`):** reduzir `duration-500`/`duration-300` para `duration-75` em modo `flash` e `duration-150` nos demais modos.

## 4. Acessibilidade
- Manter foco visível e `aria-live="polite"` no banner da Sala Inteligente sem `prefers-reduced-motion` violado.

## 5. Desempenho e Segurança
- No máximo 1 requisição simultânea por `cacheKey` (`prefetchPromisesRef` evita chamadas duplicadas).
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/hooks/useAdaptiveBroadcast.ts`, `src/components/workbench/BroadcastWorkbench.tsx` e `src/components/iot/SmartRoomWindow.tsx` — **0 achados `CONFIRMED`** (deduplicação por `cacheKey` em `prefetchPromisesRef`, `AbortController` + flag `cancelled`, `.catch(() => {})` contra unhandled rejection, zero `dangerouslySetInnerHTML`, zero segredo exposto).

## 6. Arquivos Tocados
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `src/components/iot/SmartRoomWindow.tsx`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| *Promise* de prefetch rejeitada ou abortada ao trocar perfil | Baixo | Limpar entrada de `prefetchPromisesRef` no `.finally()`, verificar `controller.signal.aborted` e não gravar erro no cache |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] Regressão `node --test tests/*.test.ts` (24/24 aprovados)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter `src/hooks/useAdaptiveBroadcast.ts`, `src/components/workbench/BroadcastWorkbench.tsx` e `src/components/iot/SmartRoomWindow.tsx` via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint`.
