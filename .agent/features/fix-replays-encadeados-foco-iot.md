# Feature: Replays Encadeados Multi-Ângulo, Áudio Fixo Principal, Retorno Automático e Sala IoT Refinada

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Contratos de Múltiplos Ângulos, Máquina de Estado do Player/Foco e Sala IoT)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.6`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
Refinar a experiência multi-ângulo e o desacoplamento audiovisual nos Perfis Médio (`pip_hd`) e Avançado (`multiview_uhd`):
1. Encadear **todos os 3 ângulos reais disponíveis** de cada gol nos clipes `public/videos/replay-gol*.mp4` (`Gol 1: 37–57s = 20s`, `Gol 2: 91–107s = 16s`, `Gol 3: 129–148s = 19s`), codificados sem áudio (`-an`) e com keyframes a cada `0,5 s` (`-g 15`).
2. Manter **somente o áudio da transmissão principal** ativo em qualquer estado (inclusive ao alternar foco), eliminando cortes de narração e conflito de `loop` nativo vs. `hard_seek`.
3. Zerar `swappedAngles` e `replayAngleIndex` imediatamente ao trocar de cena (`activeScene.id`), evitando "trave lock" ao sair de um lance.
4. Diferenciar **`Alternar Foco`** (troca de destaque visual no Médio e Avançado) de **`Alternar Ângulo`** (cicla os 3 ângulos de replay na janela secundária no Perfil Avançado `UHD1=2`).
5. Padronizar o selo de provedor no modo Ativo e adicionar reflexo luminoso ambiente na janela externa `/?view=iot` (`SmartRoomWindow.tsx`).

## 2. Não-Objetivos (Non-Goals)
- [ ] Não alterar os provedores/modelos LLM configurados (`.env` / `orchestratorMiddleware.ts`) nem a matriz normativa ABNT (`src/data/receiver-presets.ts`).
- [ ] Não adicionar áudio secundário nos clipes de replay.

## 3. UI/UX e Consistência Arquitetural
- **`Alternar Foco` vs `Alternar Ângulo`:** no Perfil Médio (`pip_hd`), existe apenas 1 fluxo de replay + botão `Alternar Foco`; no Perfil Avançado (`multiview_uhd`), `Alternar Foco` / `Gesto` alternam o destaque principal e `Alternar Ângulo` / `Voz` ciclam `1/3 → 2/3 → 3/3` pelos ângulos reais do gol.
- **Retorno automático ao vivo:** ao mudar de cena (`activeScene.id`), o foco volta automaticamente para o sinal principal (`swappedAngles = false`) e `replayAngleIndex = 0`.
- **Janela Externa IoT:** badge `GEMINI LIVE` / `CONTINGÊNCIA` padronizado no banner Ativo e halo ambiente proporcional a `lightColorHex` / `lightIntensity` / `lightPattern`.

## 4. Acessibilidade
- Preservar labels semânticos e foco visível nos botões `Alternar Foco`, `Alternar Ângulo` e controles multimodais.

## 5. Desempenho e Segurança
- Clipes `-an` com `-g 15` (keyframes a cada `0,5 s`) e pré-aquecimento único no cache HTTP com `AbortController` ao montar.
- Loop nativo do `<video>` nos clipes dedicados sem `hard_seek` contínuo em `timeupdate`.
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/types/broadcast.ts`, `src/server/orchestratorEngine.ts`, `src/data/broadcast-metadata.json`, `src/services/broadcastMetadataService.ts`, `src/hooks/useAdaptiveBroadcast.ts`, `src/components/tv/VideoLayer.tsx`, `src/components/workbench/BroadcastWorkbench.tsx`, `src/components/iot/SmartRoomWindow.tsx` e testes — **0 achados `CONFIRMED`** (coerência estrutural `videoLayout` vs. `secondaryVideoEnabled` garantida no pós-validador físico, trava `activeScene.secondaryCameraAvailable` em `showSecondaryPlayer`, validação `#RRGGBB` em `aplicarAlphaHex`, `AbortController` no pré-aquecimento, áudio secundário fixo mudo, zero `dangerouslySetInnerHTML`, zero segredo exposto).

## 6. Arquivos Tocados
- `public/videos/replay-gol1-borre.mp4`
- `public/videos/replay-gol2-gabigol.mp4`
- `public/videos/replay-gol3-virada.mp4`
- `src/types/broadcast.ts`
- `src/server/orchestratorEngine.ts`
- `src/data/broadcast-metadata.json`
- `src/services/broadcastMetadataService.ts`
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/tv/VideoLayer.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `src/components/iot/SmartRoomWindow.tsx`
- `tests/fase-1.test.ts`
- `tests/fase-2-orchestrator.test.ts`
- `.agent/docs/roteiro-apresentacao-seminario3.md`
- `.agent/docs/slides-apresentacao-seminario3.md`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Conflito entre `loop` nativo e `syncSecondary` em clipes curtos | Médio | Desativar *rate_nudge* / *hard_seek* no `timeupdate` quando `activeScene.secondaryVideoSrc` estiver ativo, deixando o navegador fazer loop nativo em `1.0x` |
| Pré-aquecimento de vídeo em ambiente de teste sem HTTP | Baixo | Envolver `fetch` de pré-aquecimento com checagem `typeof window !== 'undefined'` e `.catch(() => {})` |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] `node --test tests/*.test.ts` validando os 3 clipes encadeados e `secondaryAngles` (23/23 aprovados em 7 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os arquivos listados na seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
