# Feature: Replays Reais por Gol, Remoção de Atraso Pré-Gol e HUD Limpo Ocultável

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Metadados/Contratos de Mídia + Lógica de Sincronia + Refinamento de UI Multiview/HUD)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.5`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
Aprimorar a experiência visual e editorial da PoC eliminando o efeito de "transmissão atrasada (`-3 s`)" antes dos gols, substituindo o 2º player dos gols por **clipes reais de ângulos alternativos** extraídos de `libertadores-2019-1080p.mp4`, limpando a poluição visual sobre o vídeo (box `Estúdio Multiview UHD` redundante + barra multimodal flutuando no rodapé do vídeo + vazamento de texto em `MOMENTUM`) e adicionando um botão opcional **`Ocultar HUD` / `Mostrar HUD`** na barra da TV.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não alterar a lógica de decisão autônoma da LLM nem os contratos da ABNT NBR 25608:2025.
- [ ] Não refazer a paleta/estética geral da bancada externa além dos ajustes funcionais de limpeza do palco de vídeo.

## 3. UI/UX e Consistência Arquitetural
- **Replays somente após/nos gols:** `scene-01`, `scene-04` (`Jogo Normal 58s`), `scene-07` (`Pressão Final`) e `scene-09` (`Encerramento`) passam a ter `secondaryCameraAvailable: false` (tela única `16:9` limpa, sem janelinha atrasada). Nos gols (`scene-02`, `scene-05`, `scene-08`) e blocos de replay (`scene-03`, `scene-06`), a 2ª câmera abre automaticamente exibindo os ângulos dedicados (`replay-gol1-borre.mp4`, `replay-gol2-gabigol.mp4`, `replay-gol3-virada.mp4` com *keyframes* a cada `1 s`, ou o ângulo ao vivo complementar nos blocos `replay_analysis`).
- **Multiview ampliado:** removido o box `Estúdio Multiview UHD` de dentro do palco; grid `md:grid-cols-[2.1fr_1fr]` dá destaque amplo ao vídeo principal `16:9` (~`68%`) com câmera secundária `16:9` (~`32%`).
- **HUD limpo e opcional:**
  - Botão `Ocultar HUD` / `Mostrar HUD` na barra superior de telemetria da TV para recolher/exibir o card informativo tático opcionalmente;
  - Controles multimodais (`D-Pad`, `Simular Voz`, `Simular Gesto`) movidos para fora da imagem do vídeo (faixa compacta abaixo da barra de transporte);
  - Métrica `MOMENTUM` movida para linha dedicada (`col-span-2 min-w-0 block truncate`) abaixo de `POSSE` e `xG`, corrigindo o vazamento de `"Clímax Máximo — Virada"`.

## 4. Acessibilidade
- Botão `Ocultar HUD` / `Mostrar HUD` com `aria-pressed` e `:focus-visible`.
- Controles multimodais fora do vídeo preservam `aria-label` e navegação por teclado.

## 5. Desempenho e Segurança
- Clipes `replay-gol*.mp4` codificados em `720p` com `-g 30` (1 keyframe/segundo), carregamento rápido e zero seek-storm.
- Caminhos `secondaryVideoSrc` validados em `tests/fase-1.test.ts` (sem `#`, arquivo existente em `public/videos/`).
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/types/broadcast.ts`, `src/data/broadcast-metadata.json`, `src/services/broadcastMetadataService.ts`, `src/components/tv/VideoLayer.tsx`, `src/components/tv/GraphicsLayer.tsx`, `src/components/workbench/BroadcastWorkbench.tsx` e `tests/fase-1.test.ts` — **0 achados `CONFIRMED`** (caminhos locais validados em disco, módulo seguro em `resolveSecondaryVideoTime`, zero `dangerouslySetInnerHTML`, zero segredo exposto).

## 6. Arquivos Tocados
- `public/videos/replay-gol1-borre.mp4` *(novo)*
- `public/videos/replay-gol2-gabigol.mp4` *(novo)*
- `public/videos/replay-gol3-virada.mp4` *(novo)*
- `src/types/broadcast.ts`
- `src/data/broadcast-metadata.json`
- `src/services/broadcastMetadataService.ts`
- `src/components/tv/VideoLayer.tsx`
- `src/components/tv/GraphicsLayer.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `tests/fase-1.test.ts`
- `.agent/docs/roteiro-apresentacao-seminario3.md`
- `.agent/docs/slides-apresentacao-seminario3.md`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Sincronia quando `secondaryVideoSrc` é um clipe curto (`12–19 s`) em cena mais longa (`27–34 s`) | Médio | `resolveSecondaryVideoTime` usa módulo (`elapsedInScene % clipDuration`) quando `secondaryClipDurationSec` está definido, mantendo loop suave no 2º ângulo |
| Roteiro falando que `Jogo Normal (58s)` abre `pip_hd` | Médio | Atualizar roteiro e slide 7/8 explicando que `Jogo Normal (58s)` mantém tela única limpa (`1 player`) e escala para `Multiview UHD` + ângulo exclusivo somente no Gol (`119s`) |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] `node --test tests/*.test.ts` cobrindo validação dos novos `.mp4` e loop de clipe dedicado (22/22 aprovados em 7 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Remover `public/videos/replay-gol*.mp4` e reverter arquivos de código/documentação listados na seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
