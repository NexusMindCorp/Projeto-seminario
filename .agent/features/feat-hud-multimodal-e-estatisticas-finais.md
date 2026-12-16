# Feature: Controle Multimodal do HUD (Voz/Gestos) e Tabela Pós-Jogo de Estatísticas Reais

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Contratos de Estatísticas Reais, Estado de Fim de Reprodução + Ação Multimodal `toggle_hud`)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.7`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
1. Integrar o controle de visibilidade do HUD (`Ocultar HUD` / `Mostrar HUD`) aos comandos multimodais de **Voz** (Perfil Médio e Avançado) e **Gestos** (Perfil Avançado), preservando o botão existente na barra superior da TV de forma sincronizada.
2. Exibir ao término da transmissão (`onEnded`) uma tabela de **Pós-Jogo com Estatísticas Oficiais Reais** da final da Libertadores 2019 (Flamengo 2 × 1 River Plate, Lima — 23/11/2019), adaptando a densidade conforme o `graphicsMode` do receptor, com opções de assistir novamente ou fechar a tabela.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não consultar API externa de esportes em tempo real (estatísticas oficiais verificadas armazenadas no manifesto `broadcast-metadata.json`).
- [ ] Não alterar a lógica de decisão da LLM (`orchestratorEngine.ts`) nem a matriz normativa ABNT (`receiver-presets.ts`).

## 3. UI/UX e Consistência Arquitetural
- `hudVisible` e `toggleHud` centralizados em `useAdaptiveBroadcast.ts` para sincronia única entre o botão da barra da TV e os botões de simulação `Simular Voz: Ocultar/Exibir HUD` e `Simular Gesto: Alternar HUD`.
- `PostMatchStatsOverlay` exibido sobre o palco do player somente após `onEnded` (`showPostMatchStats === true`) e fechado automaticamente ao dar play/seek/saltar na linha do tempo.
- Adaptação por `graphicsMode`: em `compact_card`, exibe placar + 4 métricas principais; em `expanded_tactical` / `full_broadcast_hud`, exibe placar, autores dos gols e todas as 7 linhas de estatísticas oficiais (`tabular-nums`).

## 4. Acessibilidade
- Tabela semântica (`<table>`, `<thead>`, `<tbody>`, `<th scope="col|row">`) com foco visível nos botões `Assistir Novamente` e `Fechar Tabela`.

## 5. Desempenho e Segurança
- Dados estáticos tipados no manifesto JSON (zero XSS ou entrada externa não confiável).
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/types/broadcast.ts`, `src/data/broadcast-metadata.json`, `src/hooks/useAdaptiveBroadcast.ts`, `src/components/tv/PostMatchStatsOverlay.tsx`, `src/components/tv/VideoLayer.tsx`, `src/components/workbench/BroadcastWorkbench.tsx` e `tests/fase-1.test.ts` — **0 achados `CONFIRMED`** (dados estáticos tipados no manifesto, tabela semântica React sem `dangerouslySetInnerHTML`, estado único `hudVisible`, limpeza automática de `showPostMatchStats` em seek/play, zero segredo exposto).

## 6. Arquivos Tocados
- `src/types/broadcast.ts`
- `src/data/broadcast-metadata.json`
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/tv/PostMatchStatsOverlay.tsx` *(novo)*
- `src/components/tv/VideoLayer.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `tests/fase-1.test.ts`
- `.agent/docs/roteiro-apresentacao-seminario3.md`
- `.agent/docs/slides-apresentacao-seminario3.md`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Tabela pós-jogo permanecer aberta após usuário dar seek na barra de tempo | Baixo | Limpar `showPostMatchStats` em `jumpToTime` e quando `onTimeUpdate` receber seek antes do fim do vídeo |
| Divergência entre botão da barra da TV e comando de voz de HUD | Baixo | Estado único `hudVisible` no hook `useAdaptiveBroadcast` |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] `node --test tests/*.test.ts` validando `finalMatchSummary` no manifesto (24/24 aprovados em 7 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Remover `src/components/tv/PostMatchStatsOverlay.tsx` e reverter os demais arquivos da seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
