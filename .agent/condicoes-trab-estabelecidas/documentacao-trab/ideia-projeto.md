# Contexto Técnico e Arquitetural do Projeto: AdaptiveDTV+ AI (Protótipo / PoC)

Este documento consolida o contexto conceitual, normativo (ABNT NBR 25608:2025) e arquitetural do projeto **AdaptiveDTV+ AI**, elaborado para a disciplina DCC102 (Seminários 2), com o objetivo de servir como base estruturada para o planejamento por fases e implementação do protótipo (Prova de Conceito) junto a uma LLM.

---

## 1. Visão Geral e Descrição do Projeto
* **Nome do Projeto:** AdaptiveDTV+ AI — Orquestração Dinâmica de Interfaces e Recursos na TV 3.0 baseada em Capacidades da Plataforma.
* **Autores:** Gianlucca Ávila Pache de Paiva & Gabriel Lineker Francisco.
* **Descrição:** Aplicação de referência para TV 3.0 (*Broadcaster Application* executada na máquina de apresentação **TV 3.0 Ginga-HTML5**) que consulta em tempo real as capacidades estáticas e o estado operacional dinâmico do receptor via API REST padronizada (`GET /tv3/platform-capabilities`, Seção C.6.7.1 da ABNT NBR 25608:2025) e utiliza um **Agente de Inteligência Artificial** para adaptar autonomamente a interface gráfica, o consumo de memória, a alocação de múltiplos fluxos de vídeo, a interação multimodal e os efeitos sensoriais conforme o hardware disponível e o contexto da programação ao vivo.

---

## 2. Objetivo e Metas do Protótipo (PoC)
* **Objetivo Geral:** Demonstrar a viabilidade técnica de substituir regras estáticas e rígidas (`if/else`) de adaptação de aplicações na TV 3.0 por um motor de decisão baseado em IA, capaz de equilibrar a máxima imersão audiovisual/sensorial com a estabilidade operacional do receptor.
* **Metas Específicas da PoC:**
  1. **Simular o Ambiente de TV 3.0 (Mockup Normativo):** Implementar um servidor/camada de mockup fiel ao contrato da API `GET /tv3/platform-capabilities` (versão `2.0`, cabeçalho `Accept-Version: 2.0`), permitindo alternar em tempo real entre perfis extremos de receptores (ex.: *Set-Top Box* básico vs. *Smart TV 8K* completa).
  2. **Orquestração Autônoma via IA:** Integrar um modelo de linguagem (LLM com *Structured Outputs* em JSON) que receba o payload de `platformCapabilities` + o evento semântico da cena ao vivo e devolva um plano executável de renderização.
  3. **Adaptação Visual e Funcional em Tempo Real:** Comprovar visualmente, em uma mesma transmissão simulada (ex.: partida de futebol ao vivo), dois comportamentos distintos sem alteração de código da aplicação:
     * **Modo Eficiência (Receptor A — Hardware Limitado):** Bloqueio de fluxos secundários pesados e exibição de cards gráficos leves na camada gráfica (`graphics`).
     * **Modo Imersão Total (Receptor B — Hardware Avançado):** Abertura de janela *Multiview* em 4K (`availableUHD1VideoPlayers`), habilitação de comandos por voz (`recognitionModules`) e disparo simulado de efeitos de iluminação ambiente (`sensoryEffectTypes`).
  4. **Resiliência e Degradação Elegante:** Garantir que a ausência de atributos opcionais (como `physicalScreenSize` e `videoRefreshRate` em *Set-Top Boxes*) ou listas vazias de sensores nunca gere exceções em tempo de execução.

---

## 3. Base Normativa (ABNT NBR 25608:2025 & NBR 25609:2025)
Para manter fidelidade acadêmica à norma estudada, o protótipo deve respeitar estritamente os contratos abaixo:

* **Endpoint da API:** `GET http://localhost:44642/tv3/platform-capabilities`
  * **Identificador (`API id`):** `tv3ws-platform-capabilities` | **Versão:** `2.0` (`Accept-Version: 2.0`).
  * **Resposta de Sucesso (`200 OK`):** Objeto raiz `platformCapabilities` (`application/json`).
  * **Resposta de Erro (`404 Not Found`):** Objeto JSON `{ "error": { "code": 107, "description": "..." } }` caso um cliente que exija autorização envie `accessToken` ausente ou inválido (*Broadcaster Applications* locais possuem acesso direto).
* **Camadas Lógicas do Monitor (`displayLayers` — Seção 10.2.1):**
  * Substitui chaves soltas de resolução por um array estruturado com `{ "type": "video", "width": ..., "height": ... }` (camada de fundo) e `{ "type": "graphics", "width": ..., "height": ... }` (camada sobreposta onde a UI HTML5 é renderizada).
* **Atributos Estáticos Relevantes (Seção 7.7 — Tabela 2):**
  * `manufacturer`, `model`, `operatingSystem`, `operatingSystemVersion`, `versionPRP`, `versionTV30AoP`, `receiverUUID`.
  * `receiverProfile` (9 perfis normativos da ABNT NBR 25609): combinação de `builtInDisplay`, `gateway` ou `setTopBox` com `4K@60fps`, `4K@120fps` ou `8K@60fps`.
  * `physicalScreenSize` (mm) e `videoRefreshRate` (Hz) — **exclusivos** de receptores `builtInDisplay` (omitidos em `setTopBox` e `gateway`).
  * `inputDevices`: `["camera", "microphone", "mouse", "keyboard", "pointer", "touchscreen"]`.
* **Atributos Dinâmicos Relevantes (Seção 7.7 — Tabela 3):**
  * **Memória (MB):** `availableVolatileMemory` (mínimos normativos totais: 112 MB em `4K@60fps`, 150 MB em `4K@120fps`, 187 MB em `8K@60fps`) e `availableNonVolatileMemory`.
  * **Rede:** `hasNetworkConnectivity`, `hasInternetConnectivity` e `networkInterfaces` (`interfaceType`: `"wired"` | `"wireless"`).
  * **Exibidores Simultâneos:** `availableHDVideoPlayers` e `availableUHD1VideoPlayers` (quantos players extras podem ser alocados além do *Persistent Media Player* principal).
  * **Recursos Avançados e Contexto:** `currentInputDevices`, `zipCode`, `audioMixerVolume` (0–100), `friendlyName`, `availableGeolocationSources` (`gnss`, `wifi`, `mobileNetwork`, `zip`, `tbsat`, `ip`), `recognitionModules` (`voiceRecognition`, `handPoseRecognition`, `faceExpressionRecognition`, `touch`, `eyeGaze`) e `sensoryEffectTypes` (`LightType`, `ScentType`, `WindType`, `TemperatureType`, `VibrationType`, `SprayingType`, `FogType`).

---

## 4. Stack Tecnológica Sugerida para o Protótipo
A stack foi selecionada para maximizar a velocidade de desenvolvimento, facilitar a demonstração visual e espelhar o ambiente **TV 3.0 Ginga-HTML5**:

* **Frontend / Simulador Ginga-HTML5:**
  * **React + TypeScript + Vite** (renderizando a camada gráfica sobreposta ao player de vídeo HTML5).
  * **Tailwind CSS + Shadcn UI** (para construir rapidamente tanto a interface da *Broadcaster Application* quanto o painel lateral de controle/telemetria da demonstração).
* **Camada de Simulação do Receptor (Mockup TV 3.0 WebServices):**
  * **Node.js (Express ou Fastify)** ou **Mock Service Worker (MSW)** respondendo fielmente na rota `/tv3/platform-capabilities` com presets configuráveis de hardware e sliders dinâmicos em tempo real.
* **Motor de Inteligência Artificial (Agente Orquestrador):**
  * **Google Gemini API (`gemini-2.5-flash`)** via SDK oficial (`@google/genai`) com **Structured Outputs (JSON Schema)** habilitado para garantir respostas determinísticas, rápidas (< 1s) e tipadas.
* **Recursos Multimodais e Sensoriais Simulados (Opcional / Diferencial):**
  * **Web Speech API** nativa do navegador para capturar comandos de voz reais quando `recognitionModules` incluir `"voiceRecognition"`.
  * **Simulador Visual de Efeitos Sensoriais (Ambilight CSS / Ícones IoT)** reagindo aos comandos de `LightType` / `VibrationType` gerados pela IA.

---

## 5. Arquitetura Lógica do Protótipo

```text
+-------------------------------------------------------------------+
|                   PAINEL DE CONTROLE DO SIMULADOR                 |
|  [Presets: STB Básico vs Smart TV 8K]  [Disparador de Cena: GOL]  |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|            MOCKUP TV 3.0 WEBSERVICES (Porta 44642)                |
|            GET /tv3/platform-capabilities (v2.0)                  |
+---------------------------------+---------------------------------+
                                  | JSON (platformCapabilities)
                                  v
+-------------------------------------------------------------------+
|               AGENTE ORQUESTRADOR DE IA (LLM)                     |
|  Entrada: Payload do Receptor + Contexto da Cena Ao Vivo          |
|  Saída (JSON Schema): Layout, Vídeos Extras, Voz, Efeitos IoT     |
+---------------------------------+---------------------------------+
                                  | Plano de Execução Tipado
                                  v
+-------------------------------------------------------------------+
|           TELA DO TELEVISOR (CAMADAS DISPLAYLAYERS)               |
|  [Camada Video: Stream Principal + PiP 4K Condicional]            |
|  [Camada Graphics: Cards Táticos / Prompt de Voz / Efeitos Luz]   |
+-------------------------------------------------------------------+