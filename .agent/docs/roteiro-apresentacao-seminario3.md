# Roteiro Cronometrado de Apresentação — Seminários 3 (PoC AdaptiveDTV+ AI)

- **Projeto:** AdaptiveDTV+ AI — Orquestração Dinâmica de Interfaces e Recursos na TV 3.0 baseada em Capacidades da Plataforma
- **Apresentadores:** Gianlucca Ávila Pache de Paiva (**condutor principal e operador da demo**) & Gabriel Lineker Francisco (**apoio normativo ABNT, evidências e testes**)
- **Duração Máxima Estrita:** **15 minutos** (planejado para **14:00**, com **1:00** de margem de segurança)
- **Slides de Apoio Vinculados:** [`AdaptiveDTV+ AI - Apresentacao Seminario 3.pptx`](AdaptiveDTV%2B%20AI%20-%20Apresentacao%20Seminario%203.pptx) · [`AdaptiveDTV+ AI - Apresentacao Seminario 3.pdf`](AdaptiveDTV%2B%20AI%20-%20Apresentacao%20Seminario%203.pdf) · [`slides-apresentacao-seminario3.md`](slides-apresentacao-seminario3.md)
- **Base Normativa:** ABNT NBR 25608:2025 (`GET /tv3/platform-capabilities` v2.0) & ABNT NBR 25609:2025

---

## 1. Preparação Pré-Banca (5 minutos antes de entrar)
1. Garantir `.env` configurado com `LLM_PRIMARY=gemini`, `GEMINI_API_KEY` válida (`gemini-3.5-flash-lite`) e `ALT_LLM_BASE_URL=http://localhost:11434/v1` (`qwen2.5:3b` opcional de backup). **Nunca exibir o arquivo `.env` na tela compartilhada.**
2. Executar `npm run dev` no terminal e abrir `http://localhost:5173` no computador do Gianlucca.
3. Clicar em **"Abrir Sala Inteligente (Janela Externa)"** (`/?view=iot`) e posicionar a janela principal (esquerda, ~72% da tela) e a Sala Inteligente (direita, ~28% da tela) lado a lado.
4. Deixar o **Perfil 1 · Limitado** selecionado inicialmente e o vídeo pausado em `00:00` (ou `00:58` — *Jogo Normal*).

---

## 2. Cronograma Minuto a Minuto (15 minutos — Gianlucca na condução principal)

| Tempo | Bloco | Responsável | Slide | Ação Exata na Tela / Foco de Fala |
| :--- | :--- | :--- | :---: | :--- |
| `00:00–01:30` | Abertura, Problema e Proposta Modular | **Gianlucca** | 1–2 | Apresentar capa visual (Slide 1), destacar o abismo de hardware na TV 3.0 (`38 MB` Set-Top Box vs. `420 MB` Smart TV 8K) e a proposta "quebra-cabeça" via IA (`0 if/else`, Slide 2). |
| `01:30–03:30` | Base Normativa ABNT & Arquitetura Vite/IoT | **Gabriel** | 3–4 | Explicar `GET /tv3/platform-capabilities` (`Accept-Version: 2.0`, erro `107`, `displayLayers`) nos 3 perfis (Slide 3) e o fluxo processo único Vite → IA → Sala IoT desacoplada (Slide 4). |
| `03:30–05:30` | Decisão Autônoma, Resiliência & Lookahead | **Gianlucca** | 5–6 | Mostrar autonomia da LLM sem `editorialSensoryHint` + pós-validador físico (Slide 5), fallback em 3 camadas (Gemini → Ollama → Contingência) e *lookahead* sequencial `+1 → +2` (Slide 6). |
| `05:30–11:15` | **Demonstração Ao Vivo (5 cenários)** | **Gianlucca** *(operando e guiando)* + **Gabriel** *(comentários ABNT pontuais)* | 7–8 | Alternar para o navegador com `/` e `/?view=iot` lado a lado (roteiro detalhado de cliques abaixo), apoiado nos comparativos dos Slides 7 e 8. |
| `11:15–12:45` | Evidências, Qualidade & Transparência | **Gabriel** | 9–10 | Apresentar gráfico de latências do Gemini Live + cobertura (`27/27` testes, `0` erros de build/lint, Slide 9) e quadro Real vs. Simulado/Mockado (Slide 10). |
| `12:45–14:00` | Conclusão e Próximos Passos | **Gianlucca** | 10 | Fechamento destacando viabilidade da PoC, evolução (DASH/HLS, Web Speech API / MediaPipe, MQTT/Matter) e agradecimento. |
| `14:00–15:00` | Margem de Segurança / Perguntas | **Gianlucca** *(coordena)* & **Gabriel** | 10 | Buffer de 1 minuto para eventuais latências de rede ou perguntas da banca. |

---

## 3. Passo a Passo Exato da Demonstração Ao Vivo (`05:30–11:15` — Condução do Gianlucca)

1. **`05:30–06:25` — Perfil 1 (`limited`, Set-Top Box 38 MB):**
   - **Ação (Gianlucca):** Com **Perfil 1 · Limitado** ativo, clicar em **Disparar Momento do Gol (Virada)** (`119s`).
   - **O que Gianlucca demonstra (com comentário rápido do Gabriel sobre ABNT):**
     - Na TV (`CamadaVideo`): apenas **1 player** (`single_saving`), sem 2º vídeo; `CamadaGrafica` renderiza `Card Tático Leve` + `Controle Remoto`.
     - No `InspetorTecnico` (aba `Hardware ABNT`): `physicalScreenSize` e `videoRefreshRate` aparecem como `N/A — Receptor Externo` (conformidade com `setTopBox` na ABNT NBR 25608).
     - Na janela externa `/?view=iot`: **STANDBY** com selo `GEMINI LIVE` (IA respeitou `sensoryEffectTypes: []`).
2. **`06:25–07:25` — Perfil 2 (`medium`, Smart TV 4K 95 MB, `HD=1`):**
   - **Ação (Gianlucca):** Clicar em **Perfil 2 · Médio** (mesmo lance do gol). Clicar em **`Alternar Foco`** (ou no controle de **Voz** abaixo do vídeo).
   - **O que Gianlucca demonstra:**
     - A IA acopla **`PiP HD`** (`HD=1`: 1 fluxo de replay contínuo exibindo os ângulos encadeados do gol no canto inferior direito), `Placar Tático Expandido` e módulo de **Voz** (`Alternar Foco`, `Ir ao Gol`, `Ocultar HUD`).
     - Ao acionar **`Alternar Foco`**, o destaque visual troca ao vivo entre a transmissão principal e o PiP mantendo **o áudio sempre na transmissão principal** (zero corte na narração).
     - Sala IoT continua em **STANDBY** (`sensoryEffectTypes: []`).
3. **`07:25–09:40` — Perfil 3 (`advanced`, Smart TV 8K 420 MB, `UHD1=2`) — Jogo Normal → Ataque → Gol da Virada → Pós-Jogo:**
   - **Ação (Gianlucca):** Clicar em **Perfil 3 · Avançado**, clicar em **Ir para Jogo Normal (`58s`)**, arrastar ou reproduzir na transição de **Ataque (`111s`)** e clicar em **Disparar Momento do Gol (Virada) (`119s`)**. Acionar **`Alternar Foco` / `Gesto`** e **`Alternar Ângulo` / `Voz`**.
   - **O que Gianlucca demonstra (ponto alto da apresentação):**
     - Em **Jogo Normal (`58s`)**, a TV permanece em **tela única `16:9` limpa** (`single_saving`, sem janelinha atrasada pré-gol), economizando recursos.
     - Na faixa de **Ataque / Pressão Final (`111s`–`119s`, `attack_buildup`)**, apontar na janela externa `/?view=iot` que o LED RGB assume **vermelho firme (`#EF4444 steady`, `21 °C cool`)** preparando a imersão antes do chute.
     - Ao atingir/clicar em **Disparar Momento do Gol (Virada) (`119s`)**, a aplicação escala autonomamente para **`Multiview Split UHD`** (`UHD1=2`: 2 fluxos `16:9` lado a lado com **`Replay Multi-Ângulo (3 câmeras)`**), **`HUD Broadcast Completo`**, controles multimodais (**Voz + Gestos**) na faixa compacta abaixo do vídeo e dispara na Sala IoT `/?view=iot` o efeito **pulsante (`flash` a `0.68s`)** com ar-condicionado em **`18–19 °C · MODO BOOST`**, já pré-aquecido pelo *lookahead* em cadeia (`+1 → +2`).
     - Diferenciar do Médio: no **Avançado**, **`Alternar Foco` / `Gesto`** trocam o quadro principal em destaque enquanto **`Alternar Ângulo` / `Voz`** ciclam os **3 ângulos reais do gol (`1/3 → 2/3 → 3/3`)**, mantendo **o áudio fixo no sinal principal** e retornando o foco automaticamente na troca de cena.
     - Testar **`Ocultar/Exibir HUD`** via **Voz/Gestos** (ou barra da TV), abrir na aba **`Decisão IA`** o box **"Ver Entrada → JSON Gerado pela IA"** confirmando ausência de `editorialSensoryHint`, e avançar ao fim do vídeo para exibir a **tabela pós-jogo com as 7 estatísticas oficiais** + botão **`Ver Resumo IA da Partida`** (exclusivo do Perfil Avançado).
4. **`09:40–10:30` — Trade-off Dinâmico de Memória (`420 MB` → `32 MB`):**
   - **Ação (Gianlucca):** Ainda no **Perfil 3**, arrastar o slider **Memória Volátil Disponível** para **`32 MB`**.
   - **O que Gianlucca + Gabriel apontam:** Mesmo em Smart TV 8K com IoT pareado, o **Gemini Live** detecta memória crítica (`< 64 MB`) e **corta autonomamente** o 2º vídeo (`single_saving`), reduz o HUD (`compact_card`) e coloca LEDs e AC em **`SENSORY_STANDBY`** para estabilidade do receptor. Clicar em **Resetar** para restaurar `420 MB`.
5. **`10:30–11:15` — Resiliência & Conformidade Normativa (rápido):**
   - **Ação (Gianlucca):** Marcar **Testar Contingência Local** (mostrar resposta em `~1 ms` via `deterministic_fallback` mantendo o efeito `flash` nos 3 gols) e desmarcar. Se houver folga de tempo, marcar **Simular Erro ABNT 107** (erro `404 / code: 107` da ABNT NBR 25608) e clicar em *Tentar WebService Novamente*.

---

## 4. Evidências Reais dos Retornos da IA (`gemini-3.5-flash-lite`)

Dados capturados ao vivo em **2026-12-13** via `orquestrarRequisicao` (`POST /api/orchestrate`) sem envio de `editorialSensoryHint` *(coleta baseline antes da recalibragem de `119s`, da remoção do 2º player em Jogo Normal e do modo ataque `steady` em `111s`)*:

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
1. **Descoberta Normativa (`Gabriel`):**
   - `tv3MockPlugin` (`src/server/tv3MockPlugin.ts`) expõe `GET /tv3/platform-capabilities?profile=limited|medium|advanced`, validando o cabeçalho `Accept-Version: 2.0` e devolvendo `404 / code: 107` se ausente/simulado.
   - `broadcastMetadataService.ts` resolve a cena ativa em `src/data/broadcast-metadata.json` dado `currentTimeSec` e calcula o tempo do 2º vídeo (`resolveSecondaryVideoTime`, com `secondaryAngles` e `angleIndex`) nos clipes dedicados multi-ângulo dos gols (`secondaryVideoSrc`, em loop contínuo sem áudio) e trava `secondaryTime <= primaryTimeSec` nos blocos `replay_analysis`.
2. **Orquestração Autônoma por IA (`Gianlucca`):**
   - `pluginOrquestradorIA` (`src/server/orchestratorMiddleware.ts`) expõe `POST /api/orchestrate` no lado Node do Vite, mantendo `GEMINI_API_KEY` fora do bundle React.
   - `montarPromptOrquestracao` (`src/server/orchestratorEngine.ts`) envia ao `gemini-3.5-flash-lite` apenas o hardware ABNT + contexto editorial bruto (**sem** `editorialSensoryHint`), orientando vermelho firme `steady` em `attack_buildup` e pulso `flash` em `goal_climax`, sob *Structured Outputs* (`ORCHESTRATION_PLAN_JSON_SCHEMA`).
   - `sanitizarEAplicarLimitesHardware` valida a resposta contra **apenas limites físicos reais** (decoders HD/UHD1, `recognitionModules`, `sensoryEffectTypes`, regex `#RRGGBB`, faixas `0–100` e `16–30 °C`), preservando a autonomia da IA em trade-offs de memória/layout.
   - **Resiliência em 3 camadas (`orquestrarRequisicao`):** (1) Gemini Live (`timeout 8s`) com 1 retry rápido (`600 ms`) em pico `503 UNAVAILABLE`; (2) Ollama local (`qwen2.5:3b`) auto-iniciado por `garantirOllamaLocalAtivo`; (3) `montarPlanoDeterministico` instantâneo (`~1 ms`).
3. **Máquina Ginga-HTML5 e Sala IoT (`Gianlucca`):**
   - `useTransmissaoAdaptativa` (`src/hooks/useAdaptiveBroadcast.ts`) evita *flooding* com cache + `prefetchPromisesRef`, executa ***lookahead* sequencial em cadeia (`+1 → +2`)** assim que a cena atual estabiliza (cobrindo latências reais de `5–13 s` do Gemini) e faz pré-aquecimento no *hover*/foco dos atalhos e marcadores da barra temporal.
   - `BancadaTransmissao` compõe `CamadaVideo` (1 player / `PiP HD` / `Multiview UHD` com `rate_nudge` `0.94..1.06` e disparo imediato em `onSeeked`) + `CamadaGrafica` sobreposta (`displayLayers`) + `InspetorTecnico` + `PostMatchStatsOverlay`.
   - `publicarMensagemSensorial` / `assinarBarramentoSensorial` (`src/services/sensoryBusService.ts`) desacoplam os atuadores via `BroadcastChannel('tv3-sensory-bus')` + escuta complementar `storage`, alimentando `JanelaSalaInteligente` (`/?view=iot`) com animação CSS GPU (`animate-led-goal` `0.68s` em `flash`).

---

## 6. Transparência Obrigatória: O que é Real vs. Simulado/Mockado

| Componente | Real na PoC | Simulado / Mockado |
| :--- | :--- | :--- |
| **Vídeo e Metadados** | Reprodução HTML5 real de `.mp4` local (`1080p`), clipes dedicados de ângulo alternativo (`replay-gol*.mp4`) nos gols, sincronização real de 1 ou 2 elementos `<video>`, banco cronológico real em `broadcast-metadata.json` e tabela pós-jogo com as 7 estatísticas reais oficiais da partida (4 no Limitado, 7 no Médio e Avançado). | Arquivos `.mp4` locais pré-cortados (sem transcodificação HLS/DASH multi-bitrate nem *upscaling* 4K/8K) e reaproveitamento do sinal principal nos blocos de análise de replay. |
| **Processamento por IA** | Inferência real ao vivo via SDK `@google/genai` (`gemini-3.5-flash-lite` com *Structured Outputs*) + síntese autônoma de manchetes, layout e parâmetros IoT + backup real em Ollama local (`qwen2.5:3b`). | Camada 3 (`montarPlanoDeterministico`) usada apenas como contingência se as LLMs falharem ou quando acionada manualmente, além do **`Ver Resumo IA da Partida`** no **Perfil Avançado** (análise pós-jogo pré-sintetizada simulada com destaques e notas de jogadores em `aiMatchReview`, sem chamada extra de LLM). |
| **WebService ABNT** | Contrato HTTP real `GET /tv3/platform-capabilities`, cabeçalho `Accept-Version: 2.0`, erro `404 / code: 107` e presets fiéis à ABNT NBR 25608/25609. | Hardware do receptor e slider de memória simulados em middleware Node local no Vite (sem receptor físico TV 3.0). |
| **Multimodal & IoT** | Encaixe condicional dos módulos pela IA e comunicação cross-window real via `BroadcastChannel('tv3-sensory-bus')` + `storage` para `/?view=iot`. | Botões simulando comandos de Voz/Gestos (sem microfone/câmera real) e Lâmpada RGB / Ar-Condicionado virtuais na janela externa. |
