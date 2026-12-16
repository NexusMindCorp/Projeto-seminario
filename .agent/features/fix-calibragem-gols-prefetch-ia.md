# Feature: Recalibragem de Timestamps dos Gols e Prefetch Preditivo da IA

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Metadados Temporais, Máquina de Estados do Hook e Prefetch)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.2`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
Corrigir a descalibragem temporal entre os lances reais do vídeo (`public/videos/libertadores-2019-1080p.mp4`) e as cenas em `src/data/broadcast-metadata.json` — onde o 1º gol (Borré) ativava ~2 s antes do chute (`8s` vs `10s`) e o 3º gol (virada do Gabigol) ativava ~10 s depois, apenas no início do replay (`129s` vs `119s`). Além disso, eliminar a exibição da manchete da cena anterior enquanto `POST /api/orchestrate` está carregando e adicionar *prefetch* preditivo (`~3 s` antes do fim da cena durante reprodução contínua).

## 2. Não-Objetivos (Non-Goals)
- [ ] Não alterar o algoritmo de decisão da LLM no backend (`src/server/orchestratorEngine.ts`).
- [ ] Não cachear indefinidamente ignorando trocas de perfil, slider de memória ou toggle `Testar Contingência Local`.
- [ ] Não alterar a estética geral da bancada (reservada para etapa posterior).

## 3. UI/UX e Consistência Arquitetural
- Enquanto `isPlanSynced === false` (`planSceneId !== activeScene.id`), `CamadaGrafica` exibe imediatamente `activeScene.title` e `activeScene.tacticalSummary`, impedindo manchete velha junto ao selo `CLÍMAX · GOL`.
- O atalho de voz `jump_goal` lê dinamicamente o `timeSec` de `jump-flamengo-winner` no manifesto (`119s`), sem número mágico hardcoded.

## 4. Acessibilidade
- Preservar `role="status"` / `aria-live="polite"` no badge `Orquestrando IA...` sem introduzir layout shift.

## 5. Desempenho e Segurança
- Prefetch disparado no máximo 1 vez por `(profileId, availableVolatileMemory, nextScene.id, forceFallback)` durante `isPlaying === true`, sem *flooding* na API do Gemini.
- Nenhuma credencial ou `editorialSensoryHint` exposto ao prompt ou ao cliente.
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/data/broadcast-metadata.json`, `src/hooks/useAdaptiveBroadcast.ts`, `src/components/tv/GraphicsLayer.tsx`, `src/components/workbench/BroadcastWorkbench.tsx` e testes — **0 achados `CONFIRMED`** (cache indexado por perfil/RAM/cena/fallback, `AbortController` limpo em trocas de estado, zero `dangerouslySetInnerHTML`, zero segredo exposto).

## 6. Arquivos Tocados
- `src/data/broadcast-metadata.json`
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/tv/GraphicsLayer.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `tests/fase-1.test.ts`
- `tests/fase-2-orchestrator.test.ts`
- `.agent/docs/roteiro-apresentacao-seminario3.md`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Prefetch disparar junto com `forceFallback` ou troca rápida de perfil | Médio | Incluir `forceFallback` e `availableVolatileMemory` na chave do cache de prefetch e abortar requisições pendentes ao trocar de perfil |
| Dessincronização entre roteiro/testes e novo timestamp `119s` | Baixo | Atualizar assertions de `tests/fase-1.test.ts`, `tests/fase-2-orchestrator.test.ts` e referências em `roteiro-apresentacao-seminario3.md` |

## 8. Validação
- [x] Timestamps `10s`, `67s` e `119s` conferidos sem lacunas na linha temporal
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] `node --test tests/*.test.ts` com 22/22 testes aprovados (7 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os arquivos listados na seção 6 (`git checkout -- src/data/broadcast-metadata.json src/hooks/useAdaptiveBroadcast.ts src/components/tv/GraphicsLayer.tsx src/components/workbench/BroadcastWorkbench.tsx tests/ .agent/docs/roteiro-apresentacao-seminario3.md`).
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
