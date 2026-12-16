# Estrutura de Slides — Apresentação Seminários 3 (AdaptiveDTV+ AI)

> **Objetivo:** 10 slides limpos e objetivos (máx. 15 min), servindo de apoio visual à demonstração ao vivo. Copie diretamente os tópicos e diagramas para o Google Slides, PowerPoint ou Canva.

---

## Slide 1 — Capa
- **Título:** AdaptiveDTV+ AI
- **Subtítulo:** Orquestração Dinâmica de Interfaces e Recursos na TV 3.0 baseada em Capacidades da Plataforma
- **Disciplina:** Seminários 3 — Prova de Conceito (PoC)
- **Autores:** Gabriel Lineker Francisco & Gianlucca Ávila Pache de Paiva
- **Destaque visual:** Badge `ABNT NBR 25608:2025 · Ginga-HTML5 · Google Gemini`

---

## Slide 2 — Problema e Proposta ("Quebra-Cabeça Modular")
- **O Problema na TV 3.0:**
  - Parque heterogêneo: de conversores básicos (`Set-Top Box`, 38 MB) a Smart TVs 8K (420 MB, múltiplos players, sensores e IoT).
  - Regras rígidas (`if/else`) aumentam o custo para a emissora e degradam dispositivos limitados.
- **Nossa Proposta:**
  - Lógica **modular ("quebra-cabeça")**: a emissora envia metadados editoriais da transmissão e a **IA escolhe e configura dinamicamente** apenas as peças pré-homologadas compatíveis com o receptor — preservando a intenção da emissora.

---

## Slide 3 — Base Normativa: ABNT NBR 25608:2025 & NBR 25609:2025
- **Endpoint Implementado:** `GET /tv3/platform-capabilities` (`Accept-Version: 2.0`, erro normativo `404 / code: 107`).
- **Camadas Lógicas (`displayLayers`):** separação entre `video` (fundo) e `graphics` (overlay HTML5).
- **Os 3 Perfis da Demonstração:**

| Atributo ABNT | Perfil 1 (`limited`) | Perfil 2 (`medium`) | Perfil 3 (`advanced`) |
| :--- | :--- | :--- | :--- |
| Receptor | `setTopBox 4K@60fps` | `builtInDisplay 4K@60fps` | `builtInDisplay 8K@60fps` |
| Memória Volátil | `38 MB` | `95 MB` | `420 MB` |
| Players Extras | `HD: 0 \| UHD1: 0` | `HD: 1 \| UHD1: 0` | `HD: 2 \| UHD1: 2` |
| Reconhecimento | `[]` | `voiceRecognition` | `voice + handPose` |
| Efeitos Sensoriais | `[]` | `[]` | `LightType, TemperatureType` |

---

## Slide 4 — Arquitetura da PoC (Processo Único Vite + Desacoplamento IoT)

```mermaid
flowchart LR
  EM["Emissora\n(.mp4 + broadcast-metadata.json)"] --> TV["Janela Principal (/)\nBancadaTransmissao + CamadaVideo + CamadaGrafica"]
  TV -->|"GET /tv3/platform-capabilities\n(Accept-Version: 2.0)"| WS["Middleware Vite\ntv3MockPlugin"]
  TV -->|"POST /api/orchestrate"| IA["pluginOrquestradorIA\n1. Gemini 3.5 Flash Lite\n2. Ollama qwen2.5:3b\n3. Contingência Local"]
  IA -->|"OrchestrationPlan (JSON)"| TV
  TV -.->|"BroadcastChannel\n(tv3-sensory-bus)"| IOT["Janela Externa (/?view=iot)\nJanelaSalaInteligente\nLâmpada RGB + Ar-Condicionado"]
```

- **Stack:** React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 + shadcn/ui + `@google/genai` + `node:test`.
- **Segurança:** chaves de API isoladas no lado Node (`loadEnv`, zero segredos no bundle cliente).

---

## Slide 5 — Como a IA Decide (Autonomia + Blindagem)
- **Entrada enviada ao Gemini (`montarPromptOrquestracao`):**
  - Capacidades reais ABNT (`platformCapabilities`) + contexto editorial bruto da cena (`title`, `teamFocus`, `eventType`, `intensityLevel`, `tacticalSummary`).
  - **`editorialSensoryHint` NÃO é enviado à LLM** — a IA sintetiza cores RGB, padrão de luz, temperatura e manchetes do zero.
- **Saída Estruturada (*Structured Outputs*):**
  - `ORCHESTRATION_PLAN_JSON_SCHEMA` garante JSON tipado (`videoLayout`, `graphicsMode`, `multimodalMode`, `aiHeadline`, `sensoryModule`, `reasoning`).
- **Pós-Validador Físico (`sanitizarEAplicarLimitesHardware`):**
  - Impede apenas impossibilidades físicas (ex.: ligar IoT com `sensoryEffectTypes: []`), deixando 100% para a IA os trade-offs de memória e imersão.

---

## Slide 6 — Resiliência em 3 Camadas e Mapeamento do Código
- **Camada 1 (`gemini_live`):** `gemini-3.5-flash-lite` com 1 retry rápido (`600 ms`) contra picos `503 UNAVAILABLE`.
- **Camada 2 (`alt_llm`):** Ollama local (`qwen2.5:3b`) auto-iniciado no `npm run dev` (`garantirOllamaLocalAtivo`).
- **Camada 3 (`deterministic_fallback`):** `montarPlanoDeterministico` instantâneo (`~1 ms`) se nenhuma LLM responder.
- **Componentes principais em português:** `BancadaTransmissao`, `useTransmissaoAdaptativa` (*lookahead* sequencial em cadeia `+1` → `+2`), `CamadaVideo`, `CamadaGrafica`, `InspetorTecnico`, `JanelaSalaInteligente` (`BroadcastChannel` + `storage`).

---

## Slide 7 — Demonstração Ao Vivo (Tela Compartilhada)
- **Roteiro na tela (`/` + `/?view=iot` lado a lado):**
  1. **Perfil 1 (Limitado, 38 MB):** Stream único econômico + Card leve + IoT em Standby.
  2. **Perfil 2 (Médio, 95 MB · `HD=1`):** `PiP HD` com **1 replay contínuo** do gol + **`Alternar Foco`** (troca destaque visual mantendo o **áudio sempre na transmissão principal**).
  3. **Perfil 3 (Avançado, 420 MB · `UHD1=2`):** Contraste *Jogo Normal* (`58s`, tela única `16:9` limpa `single_saving`, sem janelinha atrasada) → **Ataque/Pressão** (`111s`, LED vermelho firme `#EF4444 steady`) → clicar em *Disparar Momento do Gol (Virada)* (`119s`) aciona **Multiview Split UHD** (`Ângulo Alternativo de Replay`) + HUD completo + **LED pulsando (`flash`)** + `18 °C boost`; **`Alternar Foco` / `Gesto`** trocam a janela em destaque enquanto **`Alternar Ângulo` / `Voz`** ciclam os **3 ângulos reais do gol (`1/3 → 2/3 → 3/3`)**, mantendo o **áudio sempre na transmissão principal**, com controle sincronizado **`Ocultar/Exibir HUD`** via **Voz/Gestos** (ou barra da TV) e exibição automática da **tabela pós-jogo** ao término do vídeo (no **Perfil Avançado**, mostra todas as **7 estatísticas oficiais** e oferece o botão **`Ver Resumo IA da Partida`** com análise pós-jogo pré-sintetizada simulada, destaques e notas de jogadores).
  4. **Slider de Memória (`420 MB` → `32 MB`):** IA corta vídeo extra, HUD pesado e LEDs/ar-condicionado para proteger o receptor.
  5. **Inspetor JSON + Contingência:** comprovação ao vivo de `editorialSensoryHintSentToLlm: false`.

---

## Slide 8 — Resultados Reais Capturados do Gemini (`gemini-3.5-flash-lite`)

*(Tabela histórica coletada em **2026-12-13** na versão anterior do manifesto, antes da recalibragem de `119s` e da remoção do 2º player em Jogo Normal.)*

| Cenário | Latência | Vídeo | Gráficos | IoT Sintetizado pela IA |
| :--- | :---: | :--- | :--- | :--- |
| Perfil 1 (`38 MB`) · Gol | `2694 ms` | `single_saving` | `compact_card` | Standby |
| Perfil 2 (`95 MB`) · Gol | `1328 ms` | `pip_hd` | `expanded_tactical` | Standby |
| Perfil 3 (`420 MB`) · Jogo Normal | `1685 ms` | `pip_hd` *(economia)* | `expanded_tactical` | `#E51C24` · `pulse` · `22 °C cool` |
| Perfil 3 (`420 MB`) · Gol Virada | `1709 ms` | `multiview_uhd` | `full_broadcast_hud` | `#E31B23` · `flash` · `18 °C boost` |
| Perfil 3 (`32 MB`) · Gol Virada | `1489 ms` | `single_saving` *(corte)* | `compact_card` | **Standby** *(corte por RAM)* |

- **Qualidade (`2026-12-16`):** `tsc`, `vite build` e `oxlint` com **0 erros**; **27/27 testes automatizados** (`node:test`, 8 suítes) aprovados; progressão ataque (`#EF4444 steady`) → gol (`flash` nos 3 gols) validada no Gemini Live e no fallback.

---

## Slide 9 — Transparência: O que é Real vs. Simulado/Mockado
- **Implementação Real:**
  - Reprodução HTML5 real (1 ou 2 `<video>` sincronizados), banco de metadados da emissora com as 7 estatísticas reais oficiais pós-jogo, inferência real via Google Gemini *Structured Outputs* (e backup Ollama), validação de contrato ABNT NBR 25608 (`Accept-Version: 2.0` / erro `107`) e mensageria cross-window via `BroadcastChannel`.
- **Simulado / Limitações da PoC:**
  - Receptor TV 3.0 e slider de memória mockados em middleware Node local;
  - Clipes `.mp4` locais pré-cortados para os ângulos alternativos dos gols e reaproveitamento do sinal principal nos blocos de replay (sem HLS/DASH multi-bitrate nem *upscaling* 4K/8K);
  - Botão **`Ver Resumo IA da Partida`** (disponível no **Perfil Avançado** junto às 7 estatísticas pós-jogo): exibe análise pós-jogo pré-sintetizada simulada (`aiMatchReview`, com destaques e notas de jogadores), sem chamada extra de LLM;
  - Comandos de Voz/Gestos acionados por botões simulados e atuadores IoT virtuais em janela separada (`/?view=iot`).

---

## Slide 10 — Conclusão e Trabalhos Futuros
- **Viabilidade Comprovada:** uma única aplicação Ginga-HTML5 se adapta autonomamente a receptores extremos e oscilações de memória usando IA + capacidades ABNT NBR 25608:2025.
- **Próximos Passos (além da PoC):**
  - Integração com *streaming* DASH/HLS multi-bitrate e câmeras independentes;
  - Captura real via Web Speech API / MediaPipe e ponte MQTT/Matter para dispositivos IoT físicos.
- **Obrigado!** — Repositório GitHub + Perguntas.
