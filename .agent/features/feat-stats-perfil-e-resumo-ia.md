# Feature: Integridade da Tabela Pós-Jogo por Perfil e Menu de Resumo da Partida (Avançado)

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Sincronia de `isPlanSynced` por Perfil/Memória, Exibição Pós-Jogo por Perfil e Dados de Análise)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.8`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
1. Corrigir a falha onde o **Perfil Avançado** podia exibir a tabela pós-jogo compacta (4 linhas) em vez da tabela completa (7 linhas):
   - `isPlanSynced` em `useAdaptiveBroadcast.ts` passa a validar `{ sceneId, profileId, memoryMb }` (não apenas `sceneId`), evitando herdar `compact_card` ao trocar de perfil na cena final.
   - `PostMatchStatsOverlay` passa a determinar o nível da tabela pelo perfil/memória efetiva (`limited` ou RAM `< 64 MB` → compacto 4 linhas; `medium` → completo 7 linhas; `advanced` com RAM `>= 64 MB` → completo 7 linhas + acesso ao Resumo IA), sem depender de `scene-09` (`intensityLevel: "low"`) induzir `compact_card` na LLM.
2. Adicionar no modo **Avançado** dentro do card de estatísticas pós-jogo o botão **`Ver Resumo IA da Partida`**, abrindo a visão de **Resumo da Partida** (síntese tática, 3 destaques e melhores atuações/notas simuladas com transparência explícita).

## 2. Não-Objetivos (Non-Goals)
- [ ] Não fazer chamada extra de LLM para gerar o resumo pós-jogo (conteúdo pré-sintetizado tipado em `broadcast-metadata.json` com selo transparente).
- [ ] Não alterar a lógica do motor de orquestração (`orchestratorEngine.ts`).

## 3. UI/UX e Consistência Arquitetural
- **Tabela por Perfil:**
  - Limitado (ou RAM `< 64 MB`): 4 estatísticas principais + nota de modo compacto.
  - Médio: todas as 7 estatísticas oficiais completas.
  - Avançado (`RAM >= 64 MB`): todas as 7 estatísticas oficiais completas + botão **`Ver Resumo IA da Partida`** alternando para o resumo pós-jogo (com botão `Voltar às Estatísticas`).

## 4. Acessibilidade
- Alternância entre Estatísticas e Resumo IA via botões semânticos com `:focus-visible` e `aria-pressed` / cabeçalhos claros.

## 5. Desempenho e Segurança
- Dados estáticos tipados no manifesto JSON (zero `dangerouslySetInnerHTML`, zero consumo extra de cota Gemini no pós-jogo).
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/types/broadcast.ts`, `src/data/broadcast-metadata.json`, `src/hooks/useAdaptiveBroadcast.ts`, `src/components/tv/PostMatchStatsOverlay.tsx`, `src/components/workbench/BroadcastWorkbench.tsx` e `tests/fase-1.test.ts` — **0 achados `CONFIRMED`** (dados estáticos tipados no manifesto, zero `dangerouslySetInnerHTML`, `isPlanSynced` sincronizado por `{ sceneId, profileId, memoryMb }`, exibição determinística por perfil/RAM, zero segredo exposto).

## 6. Arquivos Tocados
- `src/types/broadcast.ts`
- `src/data/broadcast-metadata.json`
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/tv/PostMatchStatsOverlay.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `tests/fase-1.test.ts`
- `.agent/docs/roteiro-apresentacao-seminario3.md`
- `.agent/docs/slides-apresentacao-seminario3.md`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Troca de perfil na cena final herdar estado antigo de `plan` | Médio | Rastrear `planMeta: { sceneId, profileId, memoryMb }` em `useAdaptiveBroadcast.ts` e derivar modo do pós-jogo pelo perfil/memória efetiva |
| Confundir resumo pré-feito com inferência ao vivo da banca | Baixo | Exibir selo explícito `Análise Pós-Jogo Pré-Sintetizada (Simulação)` no card de resumo |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] `node --test tests/*.test.ts` validando `aiMatchReview` (highlights + topPerformers) no manifesto (24/24 aprovados em 7 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os arquivos listados na seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
