# Feature: Estabilização de Sincronia e Eliminação de Travamentos no 2º Player

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Lógica Pura de Sincronia Temporal + Runtime `<video>` HTML5)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.3`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral
Eliminar os travamentos (*stuttering*) e a perda de ângulo observados na reprodução do segundo fluxo `<video>` (`PiP HD` e `Multiview UHD`). A análise do MP4 (`1920x1080`, `29.97 fps`) com `ffprobe` revelou keyframes (`I-frames`) espaçados entre `5,3 s` e `6,7 s`; somado ao limiar rígido `drift > 0.25s` no `timeupdate` e `forceSeek` de `0.05s` a cada troca de cena, o player secundário entrava em loop contínuo de re-seek.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não reencodar os arquivos `.mp4` em `public/videos/` nem adicionar player externo (HLS.js/DASH).
- [ ] Não alterar contratos da ABNT NBR 25608:2025 nem o endpoint `GET /tv3/platform-capabilities`.

## 3. UI/UX e Consistência Arquitetural
- Lógica pura determinística extraída para `src/services/videoSyncService.ts` (`avaliarSincronizacaoSecundaria`), mantendo `VideoLayer.tsx` enxuto e testável em `node:test` (RBT Nível 2).
- Micro-ajuste de `playbackRate` (`0.94` a `1.06`) para compensar desvios moderados (`0.33s–1.40s`) sem interromper a decodificação, reservando `currentTime = targetTime` apenas para desvios reais (`> 1.40s`) ou saltos explícitos do usuário (`seeking` / `seeked`) com cooldown de `1500 ms`.
- Preservação de `swappedAngles` entre transições contínuas de cena quando o player secundário continuar habilitado.

## 4. Acessibilidade
- Mantidos inalterados controles de teclado, `aria-label` e foco visível do player.

## 5. Desempenho e Segurança
- Redução drástica de chamadas a `secondary.currentTime = ...` durante reprodução contínua, evitando sobrecarga de decodificação simultânea de dois streams `1080p`.
- Entradas numéricas sanitizadas com `Number.isFinite` e faixas seguras (`clamp`).
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial em `src/services/videoSyncService.ts`, `src/components/tv/VideoLayer.tsx`, `src/hooks/useAdaptiveBroadcast.ts` e `tests/video-sync.test.ts` — **0 achados `CONFIRMED`** (sanitização contra `NaN`/`Infinity`, cooldown anti-loop de seek, zero DOM inseguro).

## 6. Arquivos Tocados
- `src/services/videoSyncService.ts` *(novo — lógica pura Nível 2 RBT)*
- `src/components/tv/VideoLayer.tsx`
- `src/hooks/useAdaptiveBroadcast.ts` *(preservação de `swappedAngles`)*
- `tests/video-sync.test.ts` *(novo — 4 testes RBT Nível 2)*

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Drift temporário entre câmeras durante replay | Médio | Micro-ajuste suave de `playbackRate` converge sem engasgar o vídeo; saltos de cena (`> 1.4s`) executam seek único |
| `secondary` preso em `seeking` ao clicar no slider | Baixo | Cooldown de `1500 ms` (`lastSecondarySeekAtRef`) + checagem `!secondary.seeking` antes de novo seek |

## 8. Validação
- [x] Testes unitários em `tests/video-sync.test.ts` cobrindo alinhamento, nudge positivo/negativo, cooldown e hard-seek (4/4 aprovados)
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] `node --test tests/*.test.ts` com 22/22 testes aprovados (7 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Remover `src/services/videoSyncService.ts` e `tests/video-sync.test.ts`, e restaurar `src/components/tv/VideoLayer.tsx` via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
