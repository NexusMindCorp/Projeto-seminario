# Estrutura de Slides — Apresentação Seminários 3 (AdaptiveDTV+ AI)

> **Espelho Textual do Deck Visual:** Referência estruturada dos 10 slides gerados em [`AdaptiveDTV+ AI - Apresentacao Seminario 3.pptx`](AdaptiveDTV%2B%20AI%20-%20Apresentacao%20Seminario%203.pptx) e [`AdaptiveDTV+ AI - Apresentacao Seminario 3.pdf`](AdaptiveDTV%2B%20AI%20-%20Apresentacao%20Seminario%203.pdf) (versão textual anterior preservada em [`backup-slides/`](backup-slides/)).

---

## Slide 1 — Capa Hero Split (`Gianlucca`)
- **Título:** AdaptiveDTV+ AI
- **Subtítulo:** Orquestração dinâmica de interfaces e IoT na TV 3.0 baseada em capacidades da plataforma.
- **Badge:** `SEMINÁRIOS 3 · PROVA DE CONCEITO` · `ABNT NBR 25608:2025 · Ginga-HTML5 · Google Gemini`
- **Autores:** Gabriel Lineker Francisco · Gianlucca Ávila Pache de Paiva
- **Destaque Visual:** Captura real em tempo de execução de *Multiview Split UHD* (`119s`) sobreposta pela janela externa `/?view=iot` pulsando no gol.

---

## Slide 2 — Problema & Proposta ("Quebra-Cabeça Modular") (`Gianlucca`)
- **Headline:** Um único código adapta de Set-Top Box (`38 MB`) a Smart TV 8K (`420 MB`)
- **Indicadores-Chave (*Bento Grid*):**
  - `38 MB` — Set-Top Box 4K (Limitado · `0` players extras · sem sensores IoT)
  - `420 MB` — Smart TV 8K (Avançado · `2 UHD1` · voz, gestos e atuadores IoT)
  - `0 if/else` — Lógica Modular por IA (peças acopladas conforme hardware e cena)
- **Contraste:** Regras rígidas multiplicam versões de interface e travam receptores limitados vs. **Quebra-Cabeça Modular** (emissora envia vídeo + metadados; IA lê capacidades ABNT e encaixa peças compatíveis).

---

## Slide 3 — Base Normativa: ABNT NBR 25608:2025 (`Gabriel`)
- **Headline:** Contrato `GET /tv3/platform-capabilities` v2.0 padroniza decisão em tempo real
- **Contratos-Chave:** `Accept-Version: 2.0` · `Erro 404 (code: 107)` · `displayLayers` (`video` + `graphics`)

| Atributo ABNT | Perfil 1 (`limited`) | Perfil 2 (`medium`) | Perfil 3 (`advanced`) |
| :--- | :--- | :--- | :--- |
| Receptor | `Set-Top Box 4K@60fps` | `Smart TV 4K (builtInDisplay)` | `Smart TV 8K (builtInDisplay)` |
| RAM Volátil | `38 MB` | `95 MB` | `420 MB` |
| Players Extras | `HD: 0 \| UHD1: 0` | `HD: 1 \| UHD1: 0` | `HD: 2 \| UHD1: 2` |
| Reconhecimento | `[]` | `voiceRecognition` | `voice + handPose` |
| Efeitos Sensoriais | `[]` | `[]` | `LightType, TemperatureType` |
| Tela / Taxa | Sem `physicalScreenSize`/`refreshRate` | `1210×680 mm · 60 Hz` | `1650×930 mm · 120 Hz` |

---

## Slide 4 — Arquitetura da PoC (`Gabriel`)
- **Headline:** Processo único Vite com barramento sensorial desacoplado
- **Diagrama Principal:**
  1. **Emissora (Real):** `libertadores-2019-1080p.mp4` + 3 clipes `replay-gol*.mp4` + `broadcast-metadata.json` (eventos + stats oficiais).
  2. **Ginga-HTML5 (React):** `CamadaVideo` (`1`/`PiP`/`Split`), `CamadaGrafica` (`HUD`), *lookahead* sequencial `+1/+2`, `InspetorTecnico` ABNT + slider RAM.
  3. **Middleware + IA (Node):** `GET /tv3/platform-capabilities` + `POST /api/orchestrate` (`Gemini Live → Ollama → Local`), chaves isoladas no servidor.
  4. **Sala IoT (`/?view=iot`):** Lâmpada RGB (`steady` e pulso `flash`) + AC `16–30 °C`, alimentados via `BroadcastChannel('tv3-sensory-bus') + storage`.

---

## Slide 5 — Decisão Autônoma por IA (`Gianlucca`)
- **Headline:** LLM sintetiza experiência sem cola editorial e sob limites físicos ABNT
- **Etapas:**
  1. **Entrada Semântica Limpa:** hardware ABNT + contexto bruto da cena (`editorialSensoryHint` nunca entra no prompt).
  2. **Structured Outputs (JSON):** `ORCHESTRATION_PLAN_JSON_SCHEMA` no `gemini-3.5-flash-lite` garante saída tipada (`videoLayout`, `graphicsMode`, `multimodalMode`, `aiHeadline`, `sensoryModule`).
  3. **Pós-Validador Físico:** `sanitizarEAplicarLimitesHardware` bloqueia apenas impossibilidades físicas sem anular escolhas da IA.
- **Prova Visual:** Captura real do Inspetor JSON exibindo `Entrada (sem editorialSensoryHint)` lado a lado com o plano gerado.

---

## Slide 6 — Resiliência & Sincronia Preditiva (`Gianlucca`)
- **Headline:** Fallback em 3 camadas e *lookahead* sequencial (`+1 → +2`)
- **Camadas de Resiliência:**
  - **Camada 1 · `gemini_live`:** `gemini-3.5-flash-lite` (`8s`) + 1 retry rápido (`503 UNAVAILABLE`).
  - **Camada 2 · `alt_llm`:** Ollama local (`qwen2.5:3b`) auto-iniciado offline no `dev`.
  - **Camada 3 · `deterministic_fallback`:** motor determinístico ABNT em `~1 ms`.
- **Pipeline Visual do *Lookahead* em Cadeia (`91s → 153s`):** Replay (`91–111s`) pré-aquece Cena 07 (`+1`) → cadeia aquece Cena 08 Gol (`+2`) `15s` antes → Ataque (`111–119s`) acende `#EF4444 steady` em `0 ms` → Gol (`119–153s`) dispara `Multiview + flash 0.68s + AC 18 °C` em `0 ms`.

---

## Slide 7 — Adaptação Real no Vídeo (`Gianlucca` · Demo Ao Vivo)
- **Headline:** Mesmo lance em `01:59` gera três experiências sem alterar a aplicação
- **Comparativo Visual Lado a Lado (capturas reais com `Gemini Live`):**
  - **Perfil 1 · Limitado (`38 MB`):** Stream único + Card leve + Controle remoto (`IoT` em Standby).
  - **Perfil 2 · Médio (`95 MB · HD=1`):** `PiP HD` com replay real + Comando de Voz + áudio fixo no sinal principal.
  - **Perfil 3 · Avançado (`420 MB · UHD1=2`):** `Multiview Split 16:9` + 3 ângulos reais + HUD completo + Voz/Gestos + Sala IoT.

---

## Slide 8 — Sala IoT Desacoplada & Pós-Jogo (`Gianlucca` · Demo Ao Vivo)
- **Headline:** Luz vermelha firme no ataque (`111s`) → pulso `flash` no gol (`119s`) + estatísticas
- **Bloco Esquerdo (`/?view=iot` via `BroadcastChannel` + `storage`):**
  - Captura `111s · Ataque (attack_buildup)`: `#EF4444 steady · 21 °C cool`.
  - Captura `119s · Gol Virada (goal_climax)`: `#DC2626 flash (0.68s) · 19 °C boost`.
- **Bloco Direito (Pós-Jogo):** captura real do painel de fim de partida com **7 estatísticas oficiais**, botão **`Ver Resumo IA da Partida`** (Avançado) e HUD ocultável por botão, Voz e Gestos.

---

## Slide 9 — Evidências Reais & Validação (`Gabriel`)
- **Headline:** Respostas ao vivo do Gemini e cobertura automatizada de ponta a ponta
- **Gráfico de Latências (`gemini-3.5-flash-lite` — coleta baseline `2026-12-13`, `5/5 gemini_live` sem `editorialSensoryHint`):**
  - Perfil 2 (`95 MB`) · Gol PiP: `1328 ms`
  - Perfil 3 (`32 MB`) · Corte RAM: `1489 ms`
  - Perfil 3 (`420 MB`) · Jogo Normal: `1685 ms`
  - Perfil 3 (`420 MB`) · Gol Multiview: `1709 ms`
  - Perfil 1 (`38 MB`) · Gol Single: `2694 ms`
- **KPIs de Engenharia:** `27/27` testes (`node:test`, 8 suítes) · `0` erros (`tsc` · `vite build` · `oxlint`) · `0ms` hit no *lookahead* em cadeia · `0` segredos expostos no cliente.

---

## Slide 10 — Transparência & Encerramento (`Gabriel` → `Gianlucca`)
- **Headline:** O que é real na PoC versus o que foi simulado conforme o escopo
- **Implementação Real (`Gabriel`):** HTML5 `.mp4` (`1080p`) + 3 clipes multi-ângulo sem som, banco temporal + 7 estatísticas oficiais, inferência Gemini *Structured Outputs* e Ollama backup, contrato ABNT NBR 25608 (`Accept-Version: 2.0` / erro `107`) e mensageria `BroadcastChannel + storage`.
- **Simulado / Próximos Passos (`Gabriel` → `Gianlucca`):** perfis de receptor/slider em middleware Node, clipes pré-cortados e `aiMatchReview` pré-sintetizado, botões voz/gestos e sala IoT virtual → evolução com DASH/HLS multi-bitrate, Web Speech API / MediaPipe e ponte MQTT/Matter.
- **Fechamento (`Gianlucca`):** Viabilidade comprovada: uma única aplicação Ginga-HTML5 guiada por IA escala do Set-Top Box à Smart TV 8K com IoT.
