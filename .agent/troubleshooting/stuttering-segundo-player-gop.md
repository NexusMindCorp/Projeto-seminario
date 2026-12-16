# Troubleshooting: Travamentos (*Stuttering*) e Perda de Ângulo no 2º Player `<video>`

- **Data:** 2026-12-16
- **Ambiente:** Windows / Browser DOM / React 19 / Vite 8 / MP4 H.264 1080p
- **Severidade:** Média
- **Status:** Resolvido

---

## 1. Descrição dos Sintomas e Erro
Durante a reprodução nos modos `PiP HD` (Perfil 2) e `Multiview Split UHD` (Perfil 3), o segundo elemento `<video>` (`secondaryVideoRef`) apresentava engasgos e travamentos frequentes em replays e transições de cena, além de reverter o ângulo selecionado via **Alternar Foco** (`swappedAngles`) ao avançar para a cena seguinte.

## 2. Causa Raiz
1. **GOP longo no MP4 + loop de *hard-seek*:** A inspeção de `public/videos/libertadores-2019-1080p.mp4` (`1920x1080`, `h264`, `29.97 fps`) com `ffprobe` confirmou keyframes (`I-frames`) espaçados entre **`5,3 s` e `6,7 s`** (`0s`, `5,91s`, `11,81s`, ..., `113,35s`, `119,25s`, `124,59s`). Em `src/components/tv/VideoLayer.tsx`, o handler `timeupdate` (~250 ms) forçava `secondary.currentTime = targetTime` sempre que `drift > 0.25s`, e a troca de cena remontava o `useEffect` disparando `forceSeek` com tolerância de apenas `0.05s`. Como decodificar até o ponto alvo a partir de um keyframe `6s` atrás leva mais que o intervalo entre eventos, o player entrava em ciclo contínuo de re-seek.
2. **Reset incondicional de `swappedAngles`:** Em `src/hooks/useAdaptiveBroadcast.ts`, toda chegada de `OrchestrationPlan` executava `setSwappedAngles(false)`, descartando a escolha manual de ângulo do usuário em transições contínuas.

## 3. Solução Definitiva
1. Extraída lógica pura determinística em `src/services/videoSyncService.ts` (`avaliarSincronizacaoSecundaria`, coberta por `tests/video-sync.test.ts`):
   - Desvios `<= 0.32s`: estado `'aligned'` mantendo `primaryPlaybackRate`;
   - Desvios moderados (`0.33s` a `1.40s`): compensação suave via `'rate_nudge'` (`playbackRate` entre `0.94` e `1.06`) sem interromper decodificação;
   - Desvios grandes (`> 1.40s` ou `> 0.85s` em seek explícito): `'hard_seek'` protegido por cooldown mínimo de `1500 ms` (`lastSecondarySeekAtRef`) e checagem `!secondary.seeking`.
2. Em `src/hooks/useAdaptiveBroadcast.ts`, `swappedAngles` agora só é resetado ao trocar de perfil ou quando o plano novo não habilita câmera secundária (`!nextPlan.secondaryVideoEnabled`).

## 4. Solução Alternativa (Workaround)
N/A (corrigido definitivamente em runtime e coberto por suíte unitária).

## 5. Prevenção
- Nunca executar `video.currentTime = ...` com limiar sub-segundo em `timeupdate` sobre streams MP4 de GOP longo (`> 2s`) sem *rate nudging* e cooldown.
- Ao introduzir novos fluxos `.mp4` em `public/videos/`, inspecionar intervalo de keyframes via `ffprobe -show_entries packet=pts_time,flags` e validar a política em `tests/video-sync.test.ts`.
