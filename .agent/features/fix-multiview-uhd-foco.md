# Feature: Redesign Funcional do Multiview UHD e Alternância de Foco (Perfil Avançado)

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 1 (Layout Responsivo Multiview, Proporção 16:9 e Ergonomia de Foco)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.4`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint`

---

## 1. Visão Geral
Corrigir a exposição visual das duas telas no modo `multiview_uhd` (Perfil 3 — Avançado) e o comportamento do botão **Alternar Foco**. No layout anterior, dividir um único container `aspect-video` (`16:9`) em `1.55fr_1fr` com `object-cover` achatava o player principal para `1,08:1` e o secundário para uma faixa vertical `0,70:1` (cortando ~61% da largura do campo), além de a troca de foco jogar o jogo principal para a faixa cortada à direita mantendo o áudio dessincronizado.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não refazer a estética geral/paleta da bancada (reservada para etapa posterior).
- [ ] Não criar testes unitários para regras puramente visuais/CSS (respeitando Nível 1 RBT de `.agent/rules/testing-policy.md`).

## 3. UI/UX e Consistência Arquitetural
- Proporção **`16:9` integral (`aspect-video` + `object-contain`)** preservada nos **dois fluxos** do `Multiview UHD` sem cortes laterais:
  - Coluna principal (`1.6fr`): vídeo em **FOCO** ocupando `aspect-video` completo, com a `CamadaGrafica` mais compacta (`max-w-[295px]`/`315px`, `p-2.5`) sempre ancorada sobre o slot principal.
  - Coluna secundária (`1fr`): câmera **SECUNDÁRIA** em `aspect-video` integral na linha 1 + painel **Estúdio Multiview UHD** na linha 2 (`FOCO PRINCIPAL`, `JANELA SECUNDÁRIA`, badge de áudio e botão rápido `Trazer para Foco Principal` / `Voltar para Sinal Principal`).
- Os dois `<video>` permanecem montados na mesma árvore React ao alternar `swappedAngles`, trocando apenas posicionamento CSS e `muted`.
- **Coerência de áudio no `Alternar Foco` (`multiview_uhd` e `pip_hd`):** somente o vídeo em foco principal reproduz áudio (respeitando o botão global de Mute).

## 4. Acessibilidade
- Mantidos botões semânticos com `:focus-visible`, labels claros indicando qual câmera está em foco principal e contraste adequado na bancada escura.

## 5. Desempenho e Segurança
- Nenhum CSS inline inseguro ou manipulação de HTML arbitrário; preserva 100% da estrutura DOM reativa do React.
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/components/tv/VideoLayer.tsx` e `src/components/tv/GraphicsLayer.tsx` — **0 achados `CONFIRMED`** (zero `dangerouslySetInnerHTML`, zero URL dinâmica não confiável).

## 6. Arquivos Tocados
- `src/components/tv/VideoLayer.tsx`
- `src/components/tv/GraphicsLayer.tsx`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Redimensionamento em telas menores (`< md`) | Baixo | Empilhamento responsivo em `grid-cols-1` (`row-start-1/2/3`) no mobile/tablet e `md:grid-cols-[1.6fr_1fr]` em telas médias/grandes |
| Conflito de mudo ao alternar foco ou clicar no botão Mute | Baixo | Controle declarativo `primaryMuted` / `secondaryMuted` sincronizado via `useEffect` |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] Layout `aspect-video` integral em ambos os slots e troca de áudio por foco implementados sem desmontar `<video>`
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter `src/components/tv/VideoLayer.tsx` e `src/components/tv/GraphicsLayer.tsx` via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint`.
