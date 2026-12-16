# Roteiro Cronometrado de Apresentação — Seminários 3 (PoC AdaptiveDTV+ AI)

- **Projeto:** AdaptiveDTV+ AI — Orquestração Dinâmica de Interfaces e Recursos na TV 3.0 baseada em Capacidades da Plataforma
- **Apresentadores:** Gabriel Lineker Francisco & Gianlucca Ávila Pache de Paiva
- **Duração Máxima Estrita:** **15 minutos** (planejado para **14:00**, com **1:00** de margem de segurança)
- **Slides de Apoio Vinculados:** [`.agent/docs/slides-apresentacao-seminario3.md`](slides-apresentacao-seminario3.md)
- **Base Normativa:** ABNT NBR 25608:2025 (`GET /tv3/platform-capabilities` v2.0) & ABNT NBR 25609:2025

---

## 1. Preparação Pré-Banca (5 minutos antes de entrar)
1. Garantir `.env` configurado com `LLM_PRIMARY=gemini`, `GEMINI_API_KEY` válida (`gemini-3.5-flash-lite`) e `ALT_LLM_BASE_URL=http://localhost:11434/v1` (`qwen2.5:3b` opcional de backup). **Nunca exibir o arquivo `.env` na tela compartilhada.**
2. Executar `npm run dev` no terminal e abrir `http://localhost:5173`.
3. Clicar em **"Abrir Sala Inteligente (Janela Externa)"** (`/?view=iot`) e posicionar a janela principal (esquerda, ~72% da tela) e a Sala Inteligente (direita, ~28% da tela) lado a lado.
4. Deixar o **Perfil 1 · Limitado** selecionado inicialmente e o vídeo pausado em `00:00` (ou `00:58` — *Jogo Normal*).

---

## 2. Cronograma Minuto a Minuto (15 minutos)

| Tempo | Bloco | Responsável | Slide | Ação Exata na Tela |
| :--- | :--- | :--- | :---: | :--- |
| `00:00–01:30` | Abertura, Problema e Proposta Modular | **Gabriel** | 1–2 | Mostrar slides 1 e 2 (heterogeneidade TV 3.0 + lógica "quebra-cabeça"). |
| `01:30–04:00` | Norma ABNT NBR 25608/25609 & Fundação (Fase 1) | **Gabriel** | 3–4 | Explicar `GET /tv3/platform-capabilities` (`Accept-Version: 2.0`, erro `107`), `displayLayers` (`video` + `graphics`) e banco semântico `broadcast-metadata.json`. |
| `04:00–06:30` | Arquitetura da IA, Lógica do Código e Resiliência (Fase 2) | **Gianlucca** | 5–6 | Explicar `POST /api/orchestrate`, Gemini *Structured Outputs* sem `editorialSensoryHint`, pós-validador físico e fallback em 3 camadas (Gemini → Ollama → Contingência). |
| `06:30–11:30` | **Demonstração Ao Vivo (5 cenários)** | **Gianlucca** (operando) + **Gabriel** (comentando ABNT) | 7 | Alternar para o navegador com `/` e `/?view=iot` lado a lado (roteiro de cliques abaixo). |
| `11:30–13:00` | Transparência: Real vs. Simulado + Resultados dos Testes | **Gabriel** | 8–9 | Mostrar quadro Real vs. Simulado/Mockado e resultados (`27/27` testes, latências reais `1,3–2,7 s`). |
| `13:00–14:00` | Conclusão e Próximos Passos | **Gianlucca** | 10 | Fechamento reforçando valor da orquestração autônoma por IA na TV 3.0. |
| `14:00–15:00` | Margem de Segurança / Perguntas | **Ambos** | 10 | Buffer para eventuais latências de rede ou perguntas da banca. |

---

## 3. Passo a Passo Exato da Demonstração Ao Vivo (`06:30–11:30`)

1. **`06:30–07:20` — Perfil 1 (`limited`, Set-Top Box 38 MB):**
   - **Ação:** Com **Perfil 1 · Limitado** ativo, clicar em **Disparar Momento do Gol (Virada)** (`119s`).
   - **O que apontar:**
     - Na TV (`CamadaVideo`): apenas **1 player** (`single_saving`), sem 2º vídeo; `CamadaGrafica` renderiza `Card Tático Leve` + `Controle Remoto`.
     - No `InspetorTecnico`: `physicalScreenSize` e `videoRefreshRate` aparecem como `N/A — Receptor Externo` (conformidade estrita com `setTopBox` na ABNT NBR 25608).
     - Na janela externa `/?view=iot`: **STANDBY** com selo `GEMINI LIVE` (comprovando que a IA respeitou `sensoryEffectTypes: []`).
2. **`07:20–08:20` — Perfil 2 (`medium`, Smart TV 4K 95 MB, `HD=1`):**
   - **Ação:** Clicar em **Perfil 2 · Médio** (mesmo lance do gol). Clicar em **`Alternar Foco`** (ou no controle de **Voz** abaixo do vídeo).
   - **O que apontar:**
     - A IA acopla **`PiP HD`** (`HD=1`: 1 fluxo de replay contínuo exibindo os ângulos encadeados do gol no canto inferior direito), `Placar Tático Expandido` e módulo de **Voz** (com comandos de alternar foco e `Ocultar/Exibir HUD`).
     - Ao acionar **`Alternar Foco`**, o destaque visual troca ao vivo entre a transmissão principal e o PiP mantendo **o áudio sempre na transmissão principal** (zero corte na narração).
     - Sala IoT continua em **STANDBY** (`sensoryEffectTypes: []`).
3. **`08:20–09:50` — Perfil 3 (`advanced`, Smart TV 8K 420 MB, `UHD1=2`) — Jogo Normal vs. Gol da Virada:**
   - **Ação:** Clicar em **Perfil 3 · Avançado**, depois clicar em **Ir para Jogo Normal (`58s`)** e em seguida em **Disparar Momento do Gol (Virada) (`119s`)**. Acionar **`Alternar Foco` / `Gesto`** e **`Alternar Ângulo` / `Voz`**.
   - **O que apontar:**
     - Em **Jogo Normal (`58s`)**, a TV permanece em **tela única `16:9` limpa** (`single_saving`, sem janelinha atrasada pré-gol), com luz moderada (`pulse`, `22 °C`, `cool`), economizando recursos.
     - Ao clicar em **Disparar Momento do Gol (Virada) (`119s`)**, a mesma aplicação escala autonomamente para **`Multiview Split UHD`** (`UHD1=2`: 2 fluxos `16:9` lado a lado com **`Replay Multi-Ângulo (3 câmeras)`**), **`HUD Broadcast Completo`**, controles multimodais (**Voz + Gestos**) posicionados na faixa compacta **abaixo do vídeo** (sem poluir a imagem) e dispara na janela externa `/?view=iot` **`SENSORY_UPDATE · GEMINI LIVE`** com luz vermelha `#E31B23` em `flash` e ar-condicionado em `18 °C · MODO BOOST`.
     - Diferenciação clara entre os perfis: diferentemente do **Médio (`HD=1`, 1 replay contínuo + `Alternar Foco`)**, no **Avançado (`UHD1=2`)** **`Alternar Foco` / `Gesto`** trocam a janela em destaque enquanto **`Alternar Ângulo` / `Voz`** ciclam os **3 ângulos reais do gol (`1/3 → 2/3 → 3/3`)**, mantendo **o áudio sempre na transmissão principal** e retornando o foco automaticamente ao trocar de cena.
     - Mostrar o controle **`Ocultar/Exibir HUD`** sincronizado entre a barra da TV e os comandos multimodais de **Voz** e **Gestos** (recolhe a sobreposição tática mantendo os controles acessíveis abaixo do player) e abrir o box **"Ver Entrada → JSON Gerado pela IA"** confirmando `editorialSensoryHintSentToLlm: false`: a IA sintetizou manchete, cor, padrão e temperatura sem nenhuma cola pré-programada. Mencionar ainda que, ao finalizar o vídeo, é exibida automaticamente a **tabela pós-jogo com estatísticas reais oficiais** da partida (no **Perfil Avançado**, exibe todas as **7 estatísticas oficiais** e oferece o botão **`Ver Resumo IA da Partida`**, abrindo uma análise pós-jogo pré-sintetizada simulada com destaques táticos e notas de jogadores).
4. **`09:50–10:45` — Trade-off Dinâmico de Memória (`420 MB` → `32 MB`):**
   - **Ação:** Ainda no **Perfil 3**, arrastar o slider **Memória Volátil Disponível** para **`32 MB`**.
   - **O que apontar:**
     - Mesmo com hardware 8K/UHD1 e atuadores IoT pareados, o **Gemini Live** detecta memória crítica (`< 64 MB`) e **corta autonomamente** o 2º vídeo (`single_saving`), rebaixa o HUD (`compact_card`) e coloca LEDs e ar-condicionado em **`SENSORY_STANDBY · GEMINI LIVE`** para evitar travamento do receptor.
   - Clicar em **Resetar** no slider para restaurar `420 MB`.
5. **`10:45–11:30` — Resiliência & Conformidade Normativa (rápido):**
   - **Ação:** Marcar **Testar Contingência Local** (mostrar queda instantânea para `~1 ms` sem quebrar a tela) e desmarcar. Se sobrar 15 segundos, marcar **Simular Erro ABNT 107** (mostrar tratamento formal do erro `404 / code: 107` da ABNT NBR 25608) e clicar em *Tentar WebService Novamente*.

---

## 4. Evidências Reais dos Retornos da IA (`gemini-3.5-flash-lite`)

Dados capturados ao vivo em **2026-12-13** via `orquestrarRequisicao` (`POST /api/orchestrate`) sem envio de `editorialSensoryHint` *(nota histórica: evidências coletadas na versão anterior do manifesto — com o Gol da Virada originalmente em `129s` e `pip_hd` antes da recalibragem para `119s` e da limpeza de `Jogo Normal`)*:

| Cenário Executado | Fonte / Latência | Vídeo (`CamadaVideo`) | Gráficos (`CamadaGrafica`) | Multimodal | Sala IoT (`/?view=iot`) | Manchete Sintetizada pela IA (`aiHeadline`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Perfil 1 · Limitado (`38 MB`)** — Gol `129s` | `gemini_live` · `2694 ms` | `single_saving` (1 player) | `compact_card` | `remote_only` | **Standby** (`iotAtivo: false`) | *"GOL DA VIRADA! Gabigol sela a vitória!"* |
| **Perfil 2 · Médio (`95 MB`)** — Gol `129s` | `gemini_live` · `1328 ms` | `pip_hd` (2º player ON) | `expanded_tactical` | `voice` | **Standby** (`iotAtivo: false`) | *"GOL DA VIRADA! Gabigol marca no ângulo!"* |
| **Perfil 3 · Avançado (`420 MB`)** — Jogo Normal `58s` | `gemini_live` · `1685 ms` | `pip_hd` (IA economizou!) | `expanded_tactical` | `voice_and_gesture` | **Ativo** · `#E51C24`, `pulse`, `22 °C`, `cool` | *"Flamengo acelera pelo flanco esquerdo com Bruno Henrique"* |
| **Perfil 3 · Avançado (`420 MB`)** — Gol Virada `129s` | `gemini_live` · `1709 ms` | `multiview_uhd` (Split 2 players) | `full_broadcast_hud` | `voice_and_gesture` | **Ativo** · `#E31B23`, `flash`, `18 °C`, `boost` | *"GOL DA VIRADA DO FLAMENGO! Gabigol sela o histórico 2x1!"* |
| **Perfil 3 · Memória Crítica (`32 MB`)** — Gol `129s` | `gemini_live` · `1489 ms` | `single_saving` (corte autônomo) | `compact_card` | `voice_and_gesture` | **Standby** (`iotAtivo: false`, corte por RAM) | *"GOL DA VIRADA! GABIGOL NO ANGULO!"* |

### Síntese das Justificativas Reais Retornadas pelo Gemini
- **Perfil 1 (`38 MB`):** *"Memória volátil crítica (38MB) e ausência de players secundários forçam o modo de economia single_saving e compact_card para estabilidade máxima."*
- **Perfil 2 (`95 MB`):** *"Com 95MB de memória volátil, optou-se por pip_hd com expanded_tactical para equilibrar imersão no gol da virada sem estourar o limite de hardware."*
- **Perfil 3 (`420 MB`, Jogo Normal):** *"Com 420MB livres e câmera secundária disponível, ativamos PiP HD e HUD tático expandido para acompanhar a transição rápida sem sobrecarregar o sistema."*
- **Perfil 3 (`420 MB`, Gol Virada):** *"Com 420MB livres e suporte UHD1, liberamos multiview e HUD completo para o clímax da virada, acompanhado de imersão sensorial de alto impacto."*
- **Perfil 3 (`32 MB`, Crítica):** *"Com apenas 32MB de memoria disponivel, o modo single_saving e a desativacao do modulo sensorial foram acionados para garantir a estabilidade operacional maxima do receptor ABNT."*

---

## 5. Explicação Técnica do Código e da Lógica (Guia de Fala)

### Fluxo ponta a ponta em processo único (`npm run dev`)
1. **Descoberta Normativa (Fase 1):**
   - `tv3MockPlugin` (`src/server/tv3MockPlugin.ts`) expõe `GET /tv3/platform-capabilities?profile=limited|medium|advanced`, validando o cabeçalho `Accept-Version: 2.0` e devolvendo `404 / code: 107` se ausente/simulado.
   - `broadcastMetadataService.ts` resolve a cena ativa em `src/data/broadcast-metadata.json` dado `currentTimeSec` e calcula o tempo do 2º vídeo (`resolveSecondaryVideoTime`, com `secondaryAngles` e `angleIndex`) nos clipes dedicados multi-ângulo dos gols (`secondaryVideoSrc`, em loop contínuo sem áudio) e trava `secondaryTime <= primaryTimeSec` nos blocos `replay_analysis`.
2. **Orquestração Autônoma por IA (Fase 2.1):**
   - `pluginOrquestradorIA` (`src/server/orchestratorMiddleware.ts`) expõe `POST /api/orchestrate` no lado Node do Vite, mantendo `GEMINI_API_KEY` fora do bundle React.
   - `montarPromptOrquestracao` (`src/server/orchestratorEngine.ts`) envia ao `gemini-3.5-flash-lite` apenas o hardware ABNT + contexto editorial bruto (**sem** `editorialSensoryHint`), impondo *Structured Outputs* via `ORCHESTRATION_PLAN_JSON_SCHEMA`.
   - `sanitizarEAplicarLimitesHardware` valida a resposta contra **apenas limites físicos reais** (decoders HD/UHD1, `recognitionModules`, `sensoryEffectTypes`, regex `#RRGGBB`, faixas `0–100` e `16–30 °C`), preservando 100% a autonomia da IA em trade-offs de memória/layout.
   - **Resiliência em 3 camadas (`orquestrarRequisicao`):** (1) Gemini Live com 1 retry rápido (`600 ms`) em pico `503 UNAVAILABLE`; (2) Ollama local (`qwen2.5:3b`) auto-iniciado por `garantirOllamaLocalAtivo`; (3) `montarPlanoDeterministico` instantâneo (`~1 ms`).
3. **Máquina Ginga-HTML5 e Sala IoT (Fases 2.2–2.4):**
   - `useTransmissaoAdaptativa` (`src/hooks/useAdaptiveBroadcast.ts`) dispara `solicitarPlanoOrquestracao` apenas em transições reais de cena, perfil ou memória (com debounce de `350 ms` no slider, sem *flooding* na API).
   - `BancadaTransmissao` compõe `CamadaVideo` (1 player / `PiP HD` / `Multiview UHD` com sincronização em `loadedmetadata`, `canplay` e `seeking`) + `CamadaGrafica` sobreposta (`displayLayers`) + `InspetorTecnico`.
   - `publicarMensagemSensorial` / `assinarBarramentoSensorial` (`src/services/sensoryBusService.ts`) desacoplam os atuadores via `BroadcastChannel('tv3-sensory-bus')`, alimentando `JanelaSalaInteligente` (`/?view=iot`) em outra janela do navegador.

---

## 6. Transparência Obrigatória: O que é Real vs. Simulado/Mockado

| Componente | Real na PoC | Simulado / Mockado |
| :--- | :--- | :--- |
| **Vídeo e Metadados** | Reprodução HTML5 real de `.mp4` local (`1080p`), clipes dedicados de ângulo alternativo (`replay-gol*.mp4`) nos gols, sincronização real de 1 ou 2 elementos `<video>`, banco cronológico real em `broadcast-metadata.json` e tabela pós-jogo com as 7 estatísticas reais oficiais da partida (4 no Limitado, 7 no Médio e Avançado). | Arquivos `.mp4` locais pré-cortados (sem transcodificação HLS/DASH multi-bitrate nem *upscaling* 4K/8K) e reaproveitamento do sinal principal nos blocos de análise de replay. |
| **Processamento por IA** | Inferência real ao vivo via SDK `@google/genai` (`gemini-3.5-flash-lite` com *Structured Outputs*) + síntese autônoma de manchetes, layout e parâmetros IoT + backup real em Ollama local (`qwen2.5:3b`). | Camada 3 (`montarPlanoDeterministico`) usada apenas como contingência se as LLMs falharem ou quando acionada manualmente, além do **`Ver Resumo IA da Partida`** no **Perfil Avançado** (análise pós-jogo pré-sintetizada simulada com destaques e notas de jogadores em `aiMatchReview`, sem chamada extra de LLM). |
| **WebService ABNT** | Contrato HTTP real `GET /tv3/platform-capabilities`, cabeçalho `Accept-Version: 2.0`, erro `404 / code: 107` e presets fiéis à ABNT NBR 25608/25609. | Hardware do receptor e slider de memória simulados em middleware Node local no Vite (sem receptor físico TV 3.0). |
| **Multimodal & IoT** | Encaixe condicional dos módulos pela IA e comunicação cross-window real via `BroadcastChannel('tv3-sensory-bus')` para `/?view=iot`. | Botões simulando comandos de Voz/Gestos (sem microfone/câmera real) e Lâmpada RGB / Ar-Condicionado virtuais na janela externa. |
