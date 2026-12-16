# AdaptiveDTV+ AI — PoC TV 3.0 (Seminários 3)

Prova de Conceito de orquestração dinâmica de interfaces e recursos para **TV 3.0** baseada em capacidades reais da plataforma (**ABNT NBR 25608:2025** e **NBR 25609:2025**), utilizando uma lógica modular (*"quebra-cabeça"*) conduzida por Inteligência Artificial.

- **Autores:** Gabriel Lineker Francisco & Gianlucca Ávila Pache de Paiva
- **Disciplina:** Seminários 3 (UFJF — DCC101)
- **Documentos de Governança & Apresentação:** [`.agent/INICIALIZACAO.md`](.agent/INICIALIZACAO.md), [Plano Mestre da PoC](.agent/docs/plano-implementacao-poc.md), [Roteiro (15 min)](.agent/docs/roteiro-apresentacao-seminario3.md) e [Slides](.agent/docs/slides-apresentacao-seminario3.md).

---

## Arquitetura Resumida

A aplicação executa em **processo único** via Vite (`npm run dev`), sem banco de dados externo:

1. **WebService ABNT TV 3.0 Mockado (`src/server/tv3MockPlugin.ts`):** expõe `GET /tv3/platform-capabilities?profile=limited|medium|advanced` validando `Accept-Version: 2.0` (com simulação do erro normativo `404 / code: 107`).
2. **Motor de Orquestração IA (`src/server/orchestratorMiddleware.ts` + `src/server/orchestratorEngine.ts`):** expõe `POST /api/orchestrate` exclusivamente no lado Node do Vite com resiliência em 3 camadas:
   - **Camada 1 (`gemini_live`):** Google Gemini (`@google/genai`, padrão `gemini-3.5-flash-lite`) com *Structured Outputs* JSON Schema.
   - **Camada 2 (`alt_llm`):** Provedor alternativo compatível com OpenAI Chat Completions (ex.: Ollama local `qwen2.5:3b`).
   - **Camada 3 (`deterministic_fallback`):** Motor determinístico instantâneo em TypeScript caso nenhuma LLM esteja disponível.
3. **Máquina Ginga-HTML5 (`src/components/tv/` + `src/components/workbench/`):**
   - `CamadaVideo`: adaptação real de `.mp4` locais em `single_saving` (1 player), `pip_hd` (2 players sincronizados com clipes reais de replay sem áudio) ou `multiview_uhd` (Split/Dual 16:9 com alternância de foco e 3 ângulos reais nos gols), além do painel pós-jogo com as 7 estatísticas oficiais (`finalMatchSummary`) e resumo IA simulado (`aiMatchReview`) no Perfil Avançado.
   - `useTransmissaoAdaptativa`: *lookahead* sequencial em cadeia (`+1` → `+2`), pré-aquecimento no *hover*/foco dos atalhos/marcadores e retorno automático de foco/ângulo entre cenas.
   - `CamadaGrafica`: *Broadcast Scorebug* adaptativo, HUD ocultável por botão/voz/gesto e módulo multimodal condicional (`remote_only`, `voice`, `voice_and_gesture`).
   - `InspetorTecnico`: troca dos 3 perfis normativos, abas `Decisão IA` | `Hardware ABNT`, slider dinâmico de memória volátil (`24–512 MB`) e inspeção Entrada → JSON da IA.
4. **Sala Inteligente IoT Desacoplada (`/?view=iot` — `src/components/iot/SmartRoomWindow.tsx`):** janela externa sincronizada em tempo real via `BroadcastChannel('tv3-sensory-bus')` + escuta complementar `storage`, simulando Lâmpada RGB (vermelho firme `steady` no ataque → pulso `flash` no gol) e Ar-Condicionado.

---

## Stack Tecnológica

- **Frontend:** React `19.3.1`, TypeScript `~7.0.2`, Vite `8.4.0`, Tailwind CSS `^4.3.5`, shadcn/ui `^4.24.1` (`@base-ui/react`, `lucide-react`)
- **IA (Node Middleware):** `@google/genai` `^3.9.0`
- **Qualidade & Testes:** `oxlint` `1.94.0`, `node:test` (`27/27` testes em 8 suítes em `tests/*.test.ts`)

---

## Como Executar Localmente

Consulte o passo a passo completo em [`.agent/docs/guia-setup-ambiente.md`](.agent/docs/guia-setup-ambiente.md).

1. **Instalar dependências:**
   ```bash
   npm ci
   ```
2. **Configurar variáveis de ambiente:**
   Copie `.env.example` para `.env` (ou `.env.local`) na raiz e preencha `GEMINI_API_KEY` (opcionalmente configure também o Ollama local para backup offline).
3. **Iniciar o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Abra `http://localhost:5173` e clique em **"Abrir Sala Inteligente (Janela Externa)"** (`/?view=iot`).

---

## Verificação e Testes

```bash
npx tsc -b --noEmit && npm run build && npm run lint
node --test tests/*.test.ts
```
