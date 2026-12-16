# 📋 Plano Mestre de Implementação — AdaptiveDTV+ AI (PoC Seminários 3)

- **Projeto:** AdaptiveDTV+ AI — Orquestração Dinâmica de Interfaces e Recursos na TV 3.0 baseada em Capacidades da Plataforma
- **Autores:** Gabriel Lineker Francisco & Gianlucca Ávila Pache de Paiva
- **Base Normativa:** ABNT NBR 25608:2025 (TV 3.0 WebServices — `GET /tv3/platform-capabilities` v2.0) & ABNT NBR 25609:2025
- **Documentos de Origem:**
  - Enunciado oficial: [`.agent/docs/documentacao-trab/enunciado.md`](documentacao-trab/enunciado.md)
  - Contexto arquitetural e normativo: [`.agent/docs/documentacao-trab/ideia-projeto.md`](documentacao-trab/ideia-projeto.md)
  - Alinhamento e recortes com o professor (DCC101): [`.agent/docs/comentado-video/resumo_dcc101_adaptive_dtv_ai.md`](comentado-video/resumo_dcc101_adaptive_dtv_ai.md)

---

## 🔄 Protocolo Obrigatório de Execução e Atualização em Tempo Real

> **REGRA PARA DESENVOLVEDORES E AGENTES DE IA:** Este documento é a fonte viva de progresso da PoC. Toda sessão de desenvolvimento **DEVE** mantê-lo sincronizado em tempo real conforme as etapas avançam:

1. **Ao iniciar uma Fase ou Subfase:**
   - Alterar o status da Fase/Subfase correspondente para `Em Andamento` na **Tabela de Rastreamento em Tempo Real** (Seção 1 deste plano), na especificação correspondente em `.agent/features/` e na tabela mestre de [`.agent/INICIALIZACAO.md`](../INICIALIZACAO.md).
2. **Durante o desenvolvimento (Ao concluir cada Subfase):**
   - Marcar imediatamente os checkboxes (`- [x]`) concluídos dentro da seção daquela Subfase neste documento.
   - Atualizar imediatamente a linha da Subfase na **Tabela de Rastreamento em Tempo Real** para `Concluído`, preenchendo a data (`YYYY-MM-DD`).
3. **Ao concluir uma Fase completa (Critério de Fechamento e Handoff):**
   - Se houve alteração em código (`.ts`, `.tsx`, `.css`), executar obrigatoriamente `npx tsc -b --noEmit && npm run lint` (ou `npm run build && npm run lint`). *Nunca executar compilador após edições exclusivas em `.md`.*
   - Executar a revisão diferencial de segurança (`@audit-fast` da skill `security-audit`) sobre os arquivos alterados e registrar o resultado na spec em `.agent/features/`.
   - Invocar o subagente somente leitura `verificador-documentacao` até obter `STATUS: APROVADO`.
   - Marcar a Fase como `Concluído` neste plano, na spec em `.agent/features/` e em [`.agent/INICIALIZACAO.md`](../INICIALIZACAO.md).
   - Gerar o **Relatório de Sessão** em `relatorios/YYYY-MM/sessao-YYYY-MM-DD-fase-<N>-<slug>.md` (versionado neste repositório conforme `.agent/rules/reporting-policy.md` para facilitar o handoff) resumindo o que foi entregue, validações executadas e estado de handoff para a próxima fase.

---

## 1. Tabela de Rastreamento em Tempo Real

| Código | Fase / Subfase | Responsável | Status | Data Conclusão | Especificação `.agent/` |
|:---|:---|:---|:---|:---|:---|
| **Fase 1** | **Fundação Normativa ABNT, Telemetria de Conteúdo e WebServices do Receptor** | **Gabriel Lineker** | `Concluído` | `2026-12-12` | [`fase-1-fundacao-abnt-metadados.md`](../features/fase-1-fundacao-abnt-metadados.md) |
| `1.1` | Contratos Tipados ABNT, Catálogo Modular e Configuração de Ambiente | Gabriel Lineker | `Concluído` | `2026-12-12` | [`fase-1-fundacao-abnt-metadados.md`](../features/fase-1-fundacao-abnt-metadados.md) |
| `1.2` | Presets dos 3 Receptores e Endpoint `GET /tv3/platform-capabilities` | Gabriel Lineker | `Concluído` | `2026-12-12` | [`fase-1-fundacao-abnt-metadados.md`](../features/fase-1-fundacao-abnt-metadados.md) |
| `1.3` | Curadoria de Mídia (`.mp4`) e Banco de Metadados da Emissora | Gabriel Lineker | `Concluído` | `2026-12-12` | [`fase-1-fundacao-abnt-metadados.md`](../features/fase-1-fundacao-abnt-metadados.md) |
| **Fase 2** | **Orquestração Autônoma via IA, Máquina Ginga-HTML5 e Ecossistema Externo IoT** | **Gianlucca Paiva** | `Concluído` | `2026-12-13` | [`fase-2-orquestracao-ia-ginga-iot.md`](../features/fase-2-orquestracao-ia-ginga-iot.md) |
| `2.1` | Motor de Orquestração IA (`POST /api/orchestrate`) e Resiliência Multi-Camada | Gianlucca Paiva | `Concluído` | `2026-12-13` | [`fase-2-orquestracao-ia-ginga-iot.md`](../features/fase-2-orquestracao-ia-ginga-iot.md) |
| `2.2` | Runtime de Vídeo Adaptativo e Sincronização Multiview (`displayLayers[video]`) | Gianlucca Paiva | `Concluído` | `2026-12-13` | [`fase-2-orquestracao-ia-ginga-iot.md`](../features/fase-2-orquestracao-ia-ginga-iot.md) |
| `2.3` | Camada Gráfica Modular (`displayLayers[graphics]`) e Bancada Broadcast | Gianlucca Paiva | `Concluído` | `2026-12-13` | [`fase-2-orquestracao-ia-ginga-iot.md`](../features/fase-2-orquestracao-ia-ginga-iot.md) |
| `2.4` | Simulador Desacoplado de Atuadores da Sala (`?view=iot` via `BroadcastChannel`) | Gianlucca Paiva | `Concluído` | `2026-12-13` | [`fase-2-orquestracao-ia-ginga-iot.md`](../features/fase-2-orquestracao-ia-ginga-iot.md) |
| **Fase 3** | **Validação Integrada e Roteiro Cronometrado da Apresentação** | **Gabriel Lineker & Gianlucca Paiva** | `Concluído` | `2026-12-16` | [`fase-3-validacao-roteiro-apresentacao.md`](../features/fase-3-validacao-roteiro-apresentacao.md) |
| `3.1` | Ensaio Ponta a Ponta dos 3 Perfis e Roteiro Síncrono (15 min) | Gabriel Lineker & Gianlucca Paiva | `Concluído` | `2026-12-16` | [`fase-3-validacao-roteiro-apresentacao.md`](../features/fase-3-validacao-roteiro-apresentacao.md) |
| `3.2` | Recalibragem de Timestamps dos Gols e Prefetch Preditivo da IA | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-calibragem-gols-prefetch-ia.md`](../features/fix-calibragem-gols-prefetch-ia.md) |
| `3.3` | Estabilização de Sincronia e Eliminação de Travamentos no 2º Player | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-sincronia-replay-segundo-player.md`](../features/fix-sincronia-replay-segundo-player.md) |
| `3.4` | Redesign Funcional do Multiview UHD e Alternância de Foco | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-multiview-uhd-foco.md`](../features/fix-multiview-uhd-foco.md) |
| `3.5` | Replays Reais por Gol, Remoção Pré-Gol e HUD Limpo Ocultável | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-replays-reais-e-hud-limpo.md`](../features/fix-replays-reais-e-hud-limpo.md) |
| `3.6` | Replays Encadeados Multi-Ângulo, Áudio Fixo, Retorno Foco e IoT | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-replays-encadeados-foco-iot.md`](../features/fix-replays-encadeados-foco-iot.md) |
| `3.7` | HUD via Voz/Gestos e Tabela Pós-Jogo de Estatísticas Reais | Gabriel Lineker | `Concluído` | `2026-12-16` | [`feat-hud-multimodal-e-estatisticas-finais.md`](../features/feat-hud-multimodal-e-estatisticas-finais.md) |
| `3.8` | Integridade Pós-Jogo por Perfil e Resumo IA da Partida (Avançado) | Gabriel Lineker | `Concluído` | `2026-12-16` | [`feat-stats-perfil-e-resumo-ia.md`](../features/feat-stats-perfil-e-resumo-ia.md) |
| `3.9` | Estilização Broadcast Studio Dark Mode e Ergonomia UI/UX | Gabriel Lineker | `Concluído` | `2026-12-16` | [`feat-estilizacao-broadcast-studio.md`](../features/feat-estilizacao-broadcast-studio.md) |
| `3.10` | Sincronia Imediata IoT (Prefetch Compartilhado 6.5s e Resposta Rápida) | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-sincronia-iot-prefetch.md`](../features/fix-sincronia-iot-prefetch.md) |
| `3.11` | Sincronismo LED IoT (Vermelho Firme no Ataque → Pulso no Gol) | Gabriel Lineker | `Concluído` | `2026-12-16` | [`feat-efeito-led-ataque-e-gol.md`](../features/feat-efeito-led-ataque-e-gol.md) |
| `3.12` | Lookahead em Cadeia, Barramento Resiliente e Testes de Sincronia IoT | Gabriel Lineker | `Concluído` | `2026-12-16` | [`fix-sincronia-luzes-e-testes.md`](../features/fix-sincronia-luzes-e-testes.md) |

---

## 2. Arquitetura Enxuta e Regras de Escopo da PoC

Para cumprir 100% dos requisitos do enunciado de Seminários 3 e dos recortes acordados com o professor sem complexidade acidental:

1. **Execução Unificada (`npm run dev`, sem banco de dados):**
   - O projeto roda em um único processo Vite. Um plugin local em `vite.config.ts` expõe os endpoints REST de simulação do receptor (`/tv3/platform-capabilities`) e de orquestração por IA (`/api/orchestrate`), mantendo chaves de API no lado Node (`.env.local`) fora do bundle do navegador.
2. **Lógica Modular ("Quebra-Cabeça"):**
   - A IA **não** inventa código arbitrário do zero: a emissora envia um banco real de metadados por *timestamp* expressando sua intenção editorial, e o motor de IA seleciona via *Structured Outputs* quais módulos pré-homologados da aplicação devem ser acoplados ou bloqueados conforme o hardware atual do receptor.
3. **Recorte das 3 Frentes:**
   - **Vídeo (Implementação Real Completa):** Reprodução HTML5 real de arquivos `.mp4` locais sincronizados ao *timecode*, adaptando resolução/modo e alocando dinamicamente 1 ou 2 players simultâneos (*Stream Único* vs. *PiP HD* vs. *Multiview Split UHD*).
   - **Interação Multimodal (Encaixe Modular + Simulação de Evento):** Demonstra a IA encaixando o módulo compatível (`remote_only`, `voice`, `voice_and_gesture`) e processando comandos simulados na interface quando o hardware possui `recognitionModules`.
   - **Efeitos Sensoriais (Encaixe Modular + Atuadores Desacoplados):** Quando `sensoryEffectTypes` está disponível no receptor, a IA encaixa o módulo sensorial e o receptor envia mensagens JSON via `BroadcastChannel('tv3-sensory-bus')` para uma **janela externa independente (`/?view=iot`)**, que representa a Lâmpada Inteligente e o Ar-Condicionado fora do ambiente da TV.

```mermaid
flowchart LR
  subgraph Emissora["Conteúdo Real da Emissora"]
    VID["Vídeos Locais (.mp4)"]
    META["broadcast-metadata.json"]
  end

  subgraph ViteServer["Middleware Node no Vite (vite.config.ts)"]
    CAP["GET /tv3/platform-capabilities"]
    ORCH["POST /api/orchestrate (Gemini + Fallback)"]
  end

  subgraph TVWindow["Janela Principal (/): Receptor TV 3.0 + Bancada"]
    VLAYER["Camada video: 1 Player | PiP HD | Multiview UHD"]
    GLAYER["Camada graphics: Cards Táticos + Módulo Multimodal"]
    INSP["Inspetor Técnico: 3 Perfis ABNT + Diagnóstico IA"]
  end

  subgraph IoTWindow["Janela Externa (/?view=iot): Sala Inteligente"]
    LAMP["Lâmpada Inteligente RGB"]
    AC["Ar-Condicionado Smart"]
  end

  INSP -->|"Accept-Version: 2.0"| CAP
  CAP -->|"platformCapabilities"| ORCH
  META -->|"Cena + Intenção Editorial"| ORCH
  ORCH -->|"OrchestrationPlan (JSON)"| VLAYER
  ORCH -->|"OrchestrationPlan (JSON)"| GLAYER
  VID --> VLAYER
  GLAYER -.->|"BroadcastChannel (tv3-sensory-bus)"| LAMP
  GLAYER -.->|"BroadcastChannel (tv3-sensory-bus)"| AC
```

### Matriz Normativa dos 3 Perfis de Receptor

| Atributo / Comportamento | Perfil 1: `limited` (Conversor Básico) | Perfil 2: `medium` (Smart TV Intermediária) | Perfil 3: `advanced` (Smart TV 8K Completa) |
|:---|:---|:---|:---|
| **`receiverProfile` (NBR 25609)** | `setTopBox` / `4K@60fps` | `builtInDisplay` / `4K@60fps` | `builtInDisplay` / `8K@60fps` |
| **`physicalScreenSize` / `videoRefreshRate`** | *Omitidos* (exclusivos de `builtInDisplay`) | Presentes (ex.: `1210x680 mm`, `60 Hz`) | Presentes (ex.: `1650x930 mm`, `120 Hz`) |
| **`availableVolatileMemory`** | `38 MB` (crítica) | `95 MB` (moderada) | `420 MB` (ampla) |
| **Players Extras (`HD` / `UHD1`)** | `HD: 0` \| `UHD1: 0` | `HD: 1` \| `UHD1: 0` | `HD: 2` \| `UHD1: 2` |
| **`recognitionModules`** | `[]` | `["voiceRecognition"]` | `["voiceRecognition", "handPoseRecognition"]` |
| **`sensoryEffectTypes`** | `[]` | `[]` | `["LightType", "TemperatureType"]` |
| **Decisão Esperada — Vídeo** | 1 player único econômico; bloqueia 2º vídeo | Vídeo principal + 2º vídeo real em *PiP* compacto (HD) | *Multiview Split/Dual* com 2 vídeos reais sincronizados em alta definição |
| **Decisão Esperada — Camada `graphics`** | Card Tático Leve (texto/estatísticas enxutas) | Placar expandido + módulo de **Voz** ativo | Overlay tático completo + módulo **Voz + Gestos** ativo |
| **Decisão Esperada — Sala IoT (`?view=iot`)** | Nenhum comando enviado (*Standby*) | Nenhum comando enviado (*Standby*) | Dispara cor/pulsação da lâmpada e ajuste do ar-condicionado |

---

## 3. Contratos de Integração Entre Fases (Handoff Técnico)

Para garantir independência total entre a Fase 1 e a Fase 2, os módulos abaixo constituem a fronteira de integração:

1. **Perfis e Capacidades (`src/types/tv3.ts` & `GET /tv3/platform-capabilities`):**
   - Query aceita pelo mockup: `GET /tv3/platform-capabilities?profile=limited|medium|advanced`
   - Cabeçalho normativo exigido: `Accept-Version: 2.0` (retornar erro normativo `{ "error": { "code": 107, "description": "..." } }` com status `404` caso simulado acesso inválido/sem versão compatível).
   - Resposta `200 OK`: `{ "platformCapabilities": PlatformCapabilities }` contendo `displayLayers` (`video` e `graphics`), atributos estáticos e atributos dinâmicos da ABNT NBR 25608:2025.
2. **Metadados da Emissora (`src/types/broadcast.ts` & `src/data/broadcast-metadata.json`):**
   - Contém descritores dos arquivos de vídeo em `public/videos/` (fluxo principal + fluxo secundário/ângulo alternativo ou *offset* temporal de replay no mesmo arquivo) e array cronológico `scenes: BroadcastSceneEvent[]` com `id`, `startTimeSec`, `endTimeSec`, `title`, `eventType`, `tacticalSummary`, `secondaryCameraAvailable` e `editorialSensoryHint` (cor hex sugerida, padrão de luz e temperatura alvo).
3. **Plano de Orquestração (`src/types/orchestration.ts`):**
   - Interface `OrchestrationRequest` (`profileId`, `platformCapabilities`, `sceneEvent`) e `OrchestrationPlan` (módulo de layout de vídeo escolhido, nível de overlay gráfico, módulo multimodal habilitado, payload opcional de efeitos sensoriais, `reasoning` curto em português, `providerSource` e `latencyMs`).

---

## 4. Detalhamento das Fases e Checklists Executáveis

---

### Fase 1 — Fundação Normativa ABNT, Telemetria de Conteúdo e WebServices do Receptor
- **Responsável:** Gabriel Lineker
- **Especificação Vinculada:** [`.agent/features/fase-1-fundacao-abnt-metadados.md`](../features/fase-1-fundacao-abnt-metadados.md)

#### Subfase 1.1 — Contratos Tipados ABNT, Catálogo Modular e Configuração de Ambiente
- [x] Criar `src/types/tv3.ts` com tipagem estrita (`ReceiverProfileId = 'limited' | 'medium' | 'advanced'`, `DisplayLayer`, `NetworkInterfaceInfo`, `PlatformCapabilities`, `PlatformCapabilitiesResponse` e `Tv3ApiErrorResponse` para código `107`), marcando `physicalScreenSize` e `videoRefreshRate` como opcionais exclusivos de `builtInDisplay`.
- [x] Criar `src/types/broadcast.ts` definindo a estrutura do manifesto de mídia e dos eventos temporais de metadados da emissora (`BroadcastManifest`, `BroadcastVideoSource`, `BroadcastSceneEvent`).
- [x] Criar `src/types/orchestration.ts` definindo o contrato modular do "quebra-cabeça" (`VideoLayoutMode`: `'single_saving' | 'pip_hd' | 'multiview_uhd'`, `GraphicsOverlayMode`, `MultimodalMode`, `SensoryCommandPayload`, `OrchestrationRequest`, `OrchestrationPlan` e `SensoryBusMessage`).
- [x] Criar `.env.example` na raiz documentando `GEMINI_API_KEY=` e variáveis opcionais do provedor alternativo (`ALT_LLM_API_KEY=`, `ALT_LLM_BASE_URL=`, `ALT_LLM_MODEL=`) sem valores sensíveis.
- [x] Disponibilizar `public/videos/*.mp4` e `relatorios/` versionados no repositório (por decisão explícita da equipe em 2026-12-12, mantendo apenas `*.local`, `dist/` e `node_modules/` no `.gitignore`).

#### Subfase 1.2 — Presets dos 3 Receptores e Endpoint `GET /tv3/platform-capabilities`
- [x] Criar `src/data/receiver-presets.ts` exportando os 3 objetos `PlatformCapabilities` completos e fiéis à ABNT NBR 25608:2025 / NBR 25609:2025 (`limited`, `medium`, `advanced`), conforme a Matriz Normativa da Seção 2.
- [x] Implementar plugin local Vite (ex.: `src/server/tv3MockPlugin.ts` registrado em `vite.config.ts`) interceptando `GET /tv3/platform-capabilities`:
  - Validar `Accept-Version: 2.0` (e permitir simulação opcional do erro normativo `404` / `code: 107`);
  - Retornar `200 OK` com `Content-Type: application/json` e `{ platformCapabilities }` referente ao perfil solicitado (`limited` | `medium` | `advanced`).
- [x] Criar o cliente HTTP frontend desacoplado `src/services/tv3CapabilitiesService.ts` (seguindo separação entre UI e camada HTTP de `.agent/rules/code-guidelines.md`) com tratamento padronizado de erros.

#### Subfase 1.3 — Curadoria de Mídia (`.mp4`) e Banco de Metadados Semânticos da Emissora
- [x] Analisar os vídeos candidatos baixados em `public/videos/`, selecionar a combinação mais adequada para demonstrar o lance normal e o clímax (gol + replay/ângulo secundário) e padronizar os nomes referenciados pelo manifesto (mantendo instrução de como obter/posicionar os `.mp4` locais caso ignorados no Git).
- [x] Criar `src/data/broadcast-metadata.json` (e helper tipado `src/services/broadcastMetadataService.ts` para resolver a cena ativa dado `currentTime`) com os *timestamps* reais do vídeo selecionado, textos táticos do lance e pistas editoriais da emissora.

#### Critério de Conclusão e Handoff da Fase 1
- [x] `npx tsc -b --noEmit && npm run lint` executados com 0 erros.
- [x] Endpoint `GET /tv3/platform-capabilities` validado para `limited`, `medium` e `advanced`.
- [x] Auditoria `@audit-fast` registrada em `.agent/features/fase-1-fundacao-abnt-metadados.md` e `verificador-documentacao` com `STATUS: APROVADO`.
- [x] Tabela de Rastreamento (Seção 1), `.agent/INICIALIZACAO.md` e relatório de sessão em `relatorios/` atualizados.

---

### Fase 2 — Orquestração Autônoma via IA, Máquina Ginga-HTML5 e Ecossistema Externo IoT
- **Responsável:** Gianlucca Paiva
- **Especificação Vinculada:** [`.agent/features/fase-2-orquestracao-ia-ginga-iot.md`](../features/fase-2-orquestracao-ia-ginga-iot.md)

#### Subfase 2.1 — Motor de Orquestração IA (`POST /api/orchestrate`) e Resiliência Multi-Camada
- [x] Criar `.agent/decisions/ADR-002-orquestrador-gemini-fallback.md` documentando a adoção da SDK oficial `@google/genai` no middleware Node do Vite, anti-decisões (não expor `GEMINI_API_KEY` no cliente React) e plano de rollback; instalar `@google/genai` via `npm install @google/genai`.
- [x] Implementar no servidor local do Vite (`src/server/orchestratorMiddleware.ts` conectado ao `vite.config.ts`) o endpoint `POST /api/orchestrate` consumindo os contratos de `src/types/orchestration.ts`:
  - **Camada 1 (Principal):** `@google/genai` (`ai.models.generateContent`) com modelo `gemini-3.5-flash-lite` (override via `GEMINI_MODEL`), `responseMimeType: "application/json"` e `responseJsonSchema` estrito espelhando `OrchestrationPlan`.
  - **Camada 2 (Provedor Alternativo Opcional):** Chamada `fetch` compatível com JSON Schema caso `ALT_LLM_API_KEY` esteja configurada e a Camada 1 falhe ou não possua chave.
  - **Camada 3 (Contingência Determinística Local):** Motor determinístico instantâneo acionado automaticamente em caso de *timeout* (> 3.5s), erro `429` ou modo offline, retornando um `OrchestrationPlan` 100% válido para que a demonstração ao vivo nunca sofra interrupção.
- [x] Criar `src/services/orchestratorService.ts` no frontend e testes unitários focados (RBT Nível 2/3, instalando `vitest` com ADR ou validando conforme `.agent/rules/testing-policy.md` se aplicável) para a lógica pura do motor de contingência/validação do plano.

#### Subfase 2.2 — Runtime de Vídeo Adaptativo e Sincronização Multiview (`displayLayers[video]`)
- [x] Implementar hook/controlador de reprodução (`src/hooks/useAdaptiveBroadcast.ts`) gerenciando:
  - Troca entre os 3 perfis normativos (`GET /tv3/platform-capabilities`);
  - Monitoramento de `currentTime` do vídeo principal para detectar mudanças de `BroadcastSceneEvent` em `broadcast-metadata.json` e disparar `POST /api/orchestrate` apenas nas transições de cena ou troca de perfil (evitando chamadas duplicadas/flooding na API);
  - Atalhos rápidos de navegação temporal (*"Ir para Jogo Normal"*, *"Disparar Momento do Gol"*) para fluidez na apresentação de 15 minutos.
- [x] Construir o componente da camada de vídeo (`src/components/tv/VideoLayer.tsx`) executando a adaptação real de mídia:
  - Modo `single_saving` (Perfil Limitado): 1 único elemento `<video>` fluido ocupando o quadro principal;
  - Modo `pip_hd` (Perfil Médio): Vídeo principal + 2º elemento `<video>` real sincronizado (mutado) em janela *Picture-in-Picture* compacta;
  - Modo `multiview_uhd` (Perfil Avançado): Layout *Multiview Split/Dual* com os 2 fluxos `<video>` reais sincronizados em alta definição e alternância de foco/ângulo;
  - Degradação resiliente caso os arquivos `.mp4` locais ainda não estejam presentes na máquina (exibindo estado orientativo claro sem quebrar a tela) e tolerância total a campos opcionais ausentes (`physicalScreenSize`, `videoRefreshRate`).

#### Subfase 2.3 — Camada Gráfica Modular (`displayLayers[graphics]`) e Bancada Técnica Broadcast
- [x] Implementar a camada gráfica sobreposta (`src/components/tv/GraphicsLayer.tsx`) renderizando apenas as peças encaixadas pelo `OrchestrationPlan`:
  - Card Tático Leve (modo econômico) vs. Placar e Telemetria Tática Expandida;
  - Widget do **Módulo Multimodal** ativo (`Controle Remoto`, `Comando de Voz` ou `Voz + Gestos`), incluindo botão de simulação rápida de comando recebido (ex.: *"Simular Voz: Alternar Ângulo"*) que atua apenas quando o módulo foi habilitado pela IA.
- [x] Construir a **Bancada de Monitoramento Broadcast** (`src/components/workbench/` + `src/App.tsx`) com Tailwind CSS v4, `shadcn/ui` e fonte `Geist` (`tabular-nums`):
  - Direção visual sóbria de estúdio/engenharia broadcast (sem gradientes genéricos "AI slop"), cobrindo os 4 estados obrigatórios (*Loading/Pending* sem layout shift, *Empty*, *Error* formatado e *Success*);
  - Painel lateral de **Inspeção Técnica**: seletor dos 3 perfis com trava contra cliques duplos durante re-orquestração, resumo legível de `platformCapabilities`, cena ativa da emissora, peças do "quebra-cabeça" ativadas vs. bloqueadas, indicador transparente da fonte de decisão (`Gemini Live` / `Contingência` + latência em `ms`) e justificativa da IA.

#### Subfase 2.4 — Simulador Desacoplado de Atuadores da Sala (`?view=iot` via `BroadcastChannel`)
- [x] Criar serviço `src/services/sensoryBusService.ts` encapsulando `BroadcastChannel('tv3-sensory-bus')` para publicação de comandos pelo receptor (somente quando `sensoryModule.enabled === true`) e assinatura pela janela externa.
- [x] Adicionar na Bancada Principal o botão **"Abrir Sala Inteligente (Janela Externa)"** (`window.open('/?view=iot', 'tv3-iot-room', 'width=460,height=680')`).
- [x] Construir a visão independente `src/components/iot/SmartRoomWindow.tsx` renderizada quando `window.location.search` contiver `view=iot`:
  - Representação visual da **Lâmpada Inteligente** (mudança de cor RGB e animação controlada conforme o evento do gol) e do **Ar-Condicionado** (temperatura em `°C` e modo);
  - Estado claro de *Aguardando Comando / Receptor sem Módulo Sensorial* nos perfis Limitado e Médio (resetando ou sinalizando inatividade ao trocar para perfil sem `sensoryEffectTypes`);
  - Log cronológico das mensagens JSON recebidas do receptor para comprovar o desacoplamento na apresentação.

#### Critério de Conclusão e Handoff da Fase 2
- [x] Fluxo completo validado nos 3 perfis + sincronização em tempo real com a janela externa `/?view=iot`.
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` executados com 0 erros.
- [x] Auditoria `@audit-fast` registrada em `.agent/features/fase-2-orquestracao-ia-ginga-iot.md` e `verificador-documentacao` com `STATUS: APROVADO`.
- [x] Tabela de Rastreamento (Seção 1), `.agent/INICIALIZACAO.md` e relatório de sessão em `relatorios/` atualizados.

---

### Fase 3 — Validação Integrada e Roteiro Cronometrado da Apresentação
- **Responsáveis:** Gabriel Lineker & Gianlucca Paiva
- **Especificação Vinculada:** [`.agent/features/fase-3-validacao-roteiro-apresentacao.md`](../features/fase-3-validacao-roteiro-apresentacao.md)

#### Subfase 3.1 — Ensaio Ponta a Ponta dos 3 Perfis e Roteiro Síncrono (15 min)
- [x] Validar a jornada completa de demonstração ao vivo (abertura da janela `/?view=iot` lado a lado, execução do lance nos perfis Limitado, Médio e Avançado com Gemini Live e teste de contingência).
- [x] Elaborar `.agent/docs/roteiro-apresentacao-seminario3.md` seguindo o formato cronometrado do Seminário 2 (máximo estrito de **15 minutos**), contendo:
  - Divisão equilibrada de falas entre Gabriel Lineker e Gianlucca Paiva;
  - Passo a passo exato de tela (o que clicar e o que apontar na UI em cada minuto);
  - Explicação objetiva da arquitetura, API ABNT NBR 25608:2025, lógica modular ("quebra-cabeça") com Google Gemini Structured Outputs e `BroadcastChannel`;
  - Transparência explícita exigida pelo enunciado sobre o que é real (fluxos de vídeo, metadados da emissora e inferência da IA) versus o que é simulado/mockado (endpoint de hardware do receptor, captura física multimodal e atuadores IoT).
- [x] Revisão dos slides (`.md`, `.pptx`, `.pdf`), roteiro, alinhamento final do `README.md` e relatório consolidado de fechamento da Fase 3 (`2026-12-16`).

#### Subfase 3.2 — Recalibragem de Timestamps dos Gols e Prefetch Preditivo da IA
- [x] Recalibrar [`src/data/broadcast-metadata.json`](../../src/data/broadcast-metadata.json) (`scene-02`: `10s`, `scene-05`: `67s`, `scene-08`: `119s`, `scene-09`: `153s` e `quickJumps`).
- [x] Rastrear `planSceneId` e adicionar prefetch preditivo (`~3 s`) em `useAdaptiveBroadcast.ts` + eliminação de manchete defasada em `GraphicsLayer.tsx`.
- [x] Atualizar testes (`tests/fase-1.test.ts`, `tests/fase-2-orchestrator.test.ts`) e roteiro (`.agent/docs/roteiro-apresentacao-seminario3.md`).

#### Subfase 3.3 — Estabilização de Sincronia e Eliminação de Travamentos no 2º Player
- [x] Criar helper puro `src/services/videoSyncService.ts` com micro-ajuste de `playbackRate` (`0.94..1.06`) e limiar tolerante ao GOP de ~6 s do MP4.
- [x] Integrar em `src/components/tv/VideoLayer.tsx`, preservar `swappedAngles` entre transições contínuas e validar com suíte `tests/video-sync.test.ts`.

#### Subfase 3.4 — Redesign Funcional do Multiview UHD e Alternância de Foco
- [x] Reestruturar `multiview_uhd` em `src/components/tv/VideoLayer.tsx` preservando `aspect-video` (`16:9`) integral nos dois players (sem corte vertical `0.70:1`) e alternância coerente de foco + áudio.
- [x] Compactar ancoragem de `src/components/tv/GraphicsLayer.tsx` sobre o palco principal para não obstruir o centro do lance.

#### Subfase 3.5 — Replays Reais por Gol, Remoção Pré-Gol e HUD Limpo Ocultável
- [x] Extrair 3 clipes reais de ângulo alternativo (`replay-gol1-borre.mp4`, `replay-gol2-gabigol.mp4`, `replay-gol3-virada.mp4`) em `public/videos/` com keyframes a cada `1 s`.
- [x] Desabilitar `secondaryCameraAvailable` antes dos gols (`scene-01`, `scene-04`, `scene-07`, `scene-09`) e vincular `secondaryVideoSrc` nos gols em `src/data/broadcast-metadata.json` + `broadcastMetadataService.ts`.
- [x] Limpar `VideoLayer.tsx` (remover box `Estúdio Multiview UHD`, ampliar palco `2.1fr_1fr`, botão `Ocultar HUD`), corrigir vazamento de `MOMENTUM` em `GraphicsLayer.tsx` e mover controles multimodais para faixa abaixo do vídeo em `BroadcastWorkbench.tsx`.
- [x] Atualizar testes (`tests/fase-1.test.ts`), roteiro e slides (`.md`).

#### Subfase 3.6 — Replays Encadeados Multi-Ângulo, Áudio Fixo, Retorno Foco e IoT
- [x] Regerar `replay-gol1-borre.mp4` (`37–57s = 20s`), `replay-gol2-gabigol.mp4` (`91–107s = 16s`) e `replay-gol3-virada.mp4` (`129–148s = 19s`) sem áudio (`-an`) e com `-g 15`, encadeando os 3 ângulos reais de cada gol.
- [x] Travar áudio fixo apenas na transmissão principal (`secondaryMuted = true`), eliminar conflito de `loop` nativo + `hard_seek` nos clipes dedicados e adicionar pré-aquecimento dos clipes.
- [x] Zerar `swappedAngles` e `replayAngleIndex` imediatamente ao trocar `activeScene.id`, e diferenciar `Alternar Foco` (Médio e Avançado) de `Alternar Ângulo` (ciclo dos 3 ângulos reais no Avançado).
- [x] Padronizar selo do provedor no modo Ativo e adicionar halo luminoso ambiente em `src/components/iot/SmartRoomWindow.tsx`.

#### Subfase 3.7 — HUD via Voz/Gestos e Tabela Pós-Jogo de Estatísticas Reais
- [x] Centralizar `hudVisible` / `toggleHud` em `useAdaptiveBroadcast.ts` e conectar `Simular Voz: Ocultar/Exibir HUD` e `Simular Gesto: Alternar HUD` mantendo o botão existente na barra da TV.
- [x] Adicionar estatísticas reais verificadas da Final da Libertadores 2019 em `broadcast-metadata.json` (`finalMatchSummary`) e exibir `PostMatchStatsOverlay` ao finalizar o vídeo (`onEnded`).
- [x] Atualizar testes (`tests/fase-1.test.ts`), roteiro e slides (`.md`).

#### Subfase 3.8 — Integridade Pós-Jogo por Perfil e Resumo IA da Partida (Avançado)
- [x] Rastrear `{ sceneId, profileId, memoryMb }` em `isPlanSynced` (`useAdaptiveBroadcast.ts`) e derivar exibição da tabela pós-jogo pelo perfil/memória efetiva (4 linhas no Limitado, 7 no Médio/Avançado).
- [x] Adicionar `aiMatchReview` em `broadcast-metadata.json` e botão `Ver Resumo IA da Partida` no `PostMatchStatsOverlay` exclusivo do Perfil Avançado (`RAM >= 64 MB`).
- [x] Atualizar testes (`tests/fase-1.test.ts`), roteiro e slides (`.md`).

#### Subfase 3.9 — Estilização Broadcast Studio Dark Mode e Ergonomia UI/UX
- [x] Aplicar paleta tonal grafite de estúdio (`#0B0F17` / `#131A26` / `#1B2434`) e tipografia em Sentence Case mantendo `tabular-nums` apenas em telemetria.
- [x] Adicionar marcadores de gol (`10s`, `67s`, `119s`) na timeline de `VideoLayer.tsx`, transformar `GraphicsLayer.tsx` em *Broadcast Scorebug* compacto e harmonizar `PostMatchStatsOverlay.tsx` + `BroadcastWorkbench.tsx`.
- [x] Agrupar `TechnicalInspector.tsx` em abas compactas (`Decisão IA` | `Hardware ABNT`) com switches táteis e refinar luminária/termostato + log colapsável em `SmartRoomWindow.tsx`.

#### Subfase 3.10 — Sincronia Imediata IoT (Prefetch Compartilhado 6.5s e Resposta Rápida)
- [x] Ampliar *lookahead* para `6,5 s`, reaproveitar *promises* de *prefetch* em voo em `useAdaptiveBroadcast.ts` e pré-aquecer cena alvo no hover/foco dos atalhos em `BroadcastWorkbench.tsx`.
- [x] Reduzir latência visual de transição (`duration-75` em `flash`, `duration-150` normal) em `SmartRoomWindow.tsx`.

#### Subfase 3.11 — Sincronismo LED IoT (Vermelho Firme no Ataque → Pulso no Gol)
- [x] Adicionar `@keyframes led-goal-pulse` (`0.68s`) e `led-ambient-breathe` (`1.6s`) em `src/index.css` e aplicá-los ao núcleo, feixe e halo em `SmartRoomWindow.tsx`.
- [x] Alinhar `scene-07` (`attack_buildup`) para `#EF4444` `steady` em `broadcast-metadata.json` e orientar vermelho firme no ataque → pulsação no gol no prompt de `orchestratorEngine.ts`.

#### Subfase 3.12 — Lookahead em Cadeia, Barramento Resiliente e Testes de Sincronia IoT
- [x] Substituir janela tardia por *lookahead* sequencial em cadeia (`+1` e `+2` após cena ativa estabilizar) em `useAdaptiveBroadcast.ts` e conectar pré-aquecimento + `onSeeked` nos marcadores de gol de `VideoLayer.tsx`.
- [x] Adicionar escuta complementar via `storage` no `sensoryBusService.ts`, deduplicação + `duration-150` na barra térmica da `SmartRoomWindow.tsx` e `lightPattern: "flash"` nos 3 gols de fallback em `broadcast-metadata.json`.
- [x] Adicionar testes RBT Nível 2 cobrindo progressão ataque → gol, barramento sensorial multi-canal e consistência dos 3 gols.
