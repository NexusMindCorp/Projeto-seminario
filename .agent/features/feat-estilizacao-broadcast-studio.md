# Feature: Estilização Broadcast Studio Dark Mode e Ergonomia UI/UX (A–E)

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 1 (Visual / UI Pura — Paleta Tonal, Tipografia, Marcadores de Timeline, Abas do Inspetor e Atuadores IoT)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.9`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint`

---

## 1. Visão Geral
Elevar o acabamento visual e a ergonomia da aplicação aplicando práticas de **Broadcast Control Room Dark Mode** e **Sports Streaming HUD** (`frontend-design`):
- **A. Elevação Tonal (60-30-10):** substituir `#000000` / `zinc-950` / `zinc-900` repetitivos por base grafite profundo (`#0B0F17`), superfícies elevadas (`#131A26`) e estado ativo (`#1B2434`) com bordas suaves (`border-white/10`), reduzindo *halation*.
- **B. Tipografia & Microcopy:** Sentence Case nos cabeçalhos e rótulos de interface, reservando `font-mono tabular-nums` exclusivamente para telemetria numérica (`MB`, `ms`, `Hz`, *timecode*, placares).
- **C. Player Esportivo (`VideoLayer` + `GraphicsLayer` + `PostMatchStatsOverlay`):** adicionar marcadores de gol (`10s`, `67s`, `119s`) sobre a timeline do player, compactar o card tático no formato *Broadcast Scorebug* com filete lateral semântico e unificar a moldura visual entre controles do player e faixa multimodal.
- **D. Inspetor Técnico (`TechnicalInspector`):** agrupar `Decisão IA` e `Hardware ABNT` em 2 abas compactas (eliminando scroll longo) e converter os checkboxes de simulação em *switches* táteis (`role="switch"`).
- **E. Sala Inteligente IoT (`SmartRoomWindow`):** aprimorar visual da luminária RGB (feixe radial proporcional à intensidade) e do termostato do ar-condicionado (barra térmica `16–30 °C`), tornando o Log JSON recolhível em `<details>`.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não adicionar novas bibliotecas de UI, ícones ou gráficos (preservar Tailwind CSS v4, shadcn/ui e `lucide-react`).
- [ ] Não criar testes unitários para regras puramente visuais/CSS (Nível 1 RBT).
- [ ] Não alterar lógica de negócio, endpoints, contratos ABNT nem props de integração existentes.

## 3. UI/UX e Consistência Arquitetural
- Paleta base unificada em todos os componentes (`#0B0F17` base, `#131A26` superfície, `#1B2434` elevado, acentos funcionais Sky/Emerald/Amber/Rose).
- Todos os botões, abas (`role="tab"`, `aria-selected`) e switches (`role="switch"`, `aria-checked`) com feedback tátil (`active:scale-[0.98]`) e `:focus-visible`.

## 4. Acessibilidade
- Contraste AA preservado sobre `#0B0F17` / `#131A26`, foco visível em `sky-400`, navegação por teclado em abas, switches, timeline e modais.

## 5. Desempenho e Segurança
- Apenas classes utilitárias Tailwind v4 e estilos inline seguros já existentes (cores hex previamente sanitizadas).
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/index.css`, `src/components/workbench/BroadcastWorkbench.tsx`, `src/components/tv/VideoLayer.tsx`, `src/components/tv/GraphicsLayer.tsx`, `src/components/tv/PostMatchStatsOverlay.tsx`, `src/components/workbench/TechnicalInspector.tsx` e `src/components/iot/SmartRoomWindow.tsx` — **0 achados `CONFIRMED`** (apenas CSS/React seguro, `lampColor` validado em `#RRGGBB`, `role="switch"` / `role="tab"` acessíveis, zero `dangerouslySetInnerHTML`, zero segredo exposto).

## 6. Arquivos Tocados
- `src/index.css`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `src/components/tv/VideoLayer.tsx`
- `src/components/tv/GraphicsLayer.tsx`
- `src/components/tv/PostMatchStatsOverlay.tsx`
- `src/components/workbench/TechnicalInspector.tsx`
- `src/components/iot/SmartRoomWindow.tsx`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Sobreposição de marcadores de gol com o thumb do `<input type="range">` | Baixo | Posicionar marcadores em trilha `pointer-events-none` logo acima/atrás da barra de range com `z-0` e range `z-10` |
| Ocultar informações importantes dentro de abas no Inspetor | Baixo | Manter Seletor de Perfis, Slider de Memória e switches sempre visíveis; alternar apenas entre `Decisão IA` (padrão) e `Hardware ABNT` |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] Regressão de suíte existente (`node --test tests/*.test.ts` — 24/24 aprovados)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os arquivos listados na seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint`.
