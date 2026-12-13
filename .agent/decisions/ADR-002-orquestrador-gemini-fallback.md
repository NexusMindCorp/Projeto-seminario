# ADR-002: Motor de Orquestração via `@google/genai` (Middleware Vite) com Resiliência em 3 Camadas

- **Data:** 2026-12-13
- **Status:** Implementado

> **Nota sobre imutabilidade:** Uma ADR aprovada nunca é reescrita retroativamente. Se o cenário mudar, crie uma nova ADR e atualize o status desta para `Substituído por [ADR: nome-da-nova-decisao]`.

---

## 1. Contexto e Motivação
Na Fase 2 da PoC **AdaptiveDTV+ AI**, o receptor precisa enviar o perfil de capacidades ABNT NBR 25608:2025 (`platformCapabilities`) e o evento editorial ativo da emissora (`sceneEvent`) para um motor de decisão por IA que retorne um `OrchestrationPlan` estritamente tipado (lógica modular "quebra-cabeça").

O projeto roda em processo único via Vite (`npm run dev` / `npm run preview`) sem backend separado nem banco de dados, e a apresentação ao vivo tem limite rígido de 15 minutos — exigindo baixa latência, proteção absoluta das credenciais de API e garantia de que falhas de rede, cota (`429`) ou *timeout* jamais interrompam a demonstração.

## 2. Decisão Arquitetural
1. **Adoção da SDK oficial `@google/genai`** no lado Node.js do middleware Vite (`src/server/orchestratorMiddleware.ts`, registrado em `vite.config.ts` em `configureServer` e `configurePreviewServer`), expondo `POST /api/orchestrate`.
2. **Orquestração em 3 camadas de resiliência** (com *timeout* curto de `3.5s` por camada externa):
   - **Camada 1 (Principal — `gemini_live`):** `GoogleGenAI` (`ai.models.generateContent`) com modelo `gemini-2.5-flash`, `config.responseMimeType = "application/json"` e `config.responseJsonSchema` espelhando o contrato `OrchestrationPlan`.
     > *Nota operacional (2026-12-13):* Em validação ao vivo, `gemini-2.5-flash` retornou `404 NOT_FOUND` (descontinuado para novas chaves); o modelo padrão foi atualizado para `gemini-3.5-flash-lite` (override via `GEMINI_MODEL`, timeout `8 s`, 1 retry rápido de `600 ms` em pico `503 UNAVAILABLE`). A Camada 2 suporta `LLM_PRIMARY=gemini|alt` e auto-start de Ollama local (`qwen2.5:3b`, `max_tokens: 768`, timeout `18 s`) via `garantirOllamaLocalAtivo`. O pós-validador (`sanitizarEAplicarLimitesHardware`) foi separado da política de contingência (`derivarPoliticaContingencia`) para impor apenas limites físicos reais sem sobrescrever decisões autônomas de memória da IA.
   - **Camada 2 (Provedor Alternativo Opcional — `alt_llm`):** Chamada `fetch` compatível com OpenAI Chat Completions JSON Schema quando `ALT_LLM_API_KEY`, `ALT_LLM_BASE_URL` e `ALT_LLM_MODEL` estiverem definidos no `.env.local` e a Camada 1 falhar ou não tiver chave.
   - **Camada 3 (Contingência Determinística Local — `deterministic_fallback`):** Motor puro e instantâneo em TypeScript que aplica exatamente a Matriz Normativa ABNT NBR 25608:2025 e valida/sanitiza qualquer plano retornado antes de entregá-lo ao frontend.
3. **Validação e Sanitização de Saída (Defesa em Profundidade):** Todo JSON retornado pelas Camadas 1 e 2 passa por validação estrutural estrita (whitelist de enums, validação de cor hex `#RRGGBB`, faixa segura de intensidade `0..100` e temperatura `16..30 °C`, além de garantia de aderência às capacidades reais do hardware para impedir alucinações que habilitem sensores inexistentes).
4. **Testes Automatizados (YAGNI):** Manter o runner nativo `node:test` (`node --test tests/*.test.ts`), já adotado na Fase 1, sem adicionar `vitest` ou dependências extras de teste.

## 3. Alternativas Consideradas e Descartadas (Anti-Decisões)
- **Chamar a API do Gemini diretamente do navegador (bundle React / `VITE_GEMINI_API_KEY`):** Descartado por expor a chave secreta no cliente (violação crítica de segurança).
- **Usar a SDK legada `@google/generative-ai`:** Descartado porque `@google/genai` é a SDK oficial unificada atual do Google para Gemini 2.5 com suporte nativo a `responseJsonSchema`.
- **Criar um servidor Express/Fastify separado ou banco de dados:** Descartado por violar a arquitetura enxuta de processo único do Vite definida no plano mestre.
- **Instalar `vitest` apenas para testar lógica pura do orquestrador:** Descartado por YAGNI, dado que `node --test tests/*.test.ts` já executa testes TypeScript nativamente no Node com zero dependência extra.

## 4. Mapeamento de Arquivos
- `package.json` / `package-lock.json` — adição da dependência `@google/genai`.
- `vite.config.ts` — registro do plugin/middleware `orchestratorPlugin()`.
- `src/server/orchestratorEngine.ts` — lógica pura de validação de entrada/saída, sanitização e motor determinístico local (Camada 3), facilmente testável sem rede.
- `src/server/orchestratorMiddleware.ts` — endpoint `POST /api/orchestrate`, leitura segura de `GEMINI_API_KEY` / `ALT_LLM_*` via `loadEnv` do Vite (sem prefixo `VITE_`), limite de tamanho de body e integração das 3 camadas.
- `src/services/orchestratorService.ts` — cliente HTTP frontend desacoplado consumindo `POST /api/orchestrate`.
- `tests/fase-2-orchestrator.test.ts` — testes unitários e de integração de borda (`node:test`) cobrindo fallback determinístico, sanitização anti-alucinação e comportamento do middleware HTTP.

## 5. Antes vs. Depois
```diff
- Apenas GET /tv3/platform-capabilities no middleware Vite (Fase 1), sem motor de decisão IA
+ POST /api/orchestrate no middleware Vite com @google/genai (Structured Outputs) + Camada 2 opcional + fallback determinístico validado
```

## 6. Análise de Risco e Mitigação
| Risco | Probabilidade | Impacto | Mitigação |
|:---|:---|:---|:---|
| Erro `429`, chave ausente ou latência > 3.5s na apresentação ao vivo | Média | Alto | `AbortController` / timeout de `3.5s` com queda automática para Camada 2 (`alt_llm`) e Camada 3 (`deterministic_fallback`), exibindo `providerSource` e `latencyMs` na bancada |
| Alucinação da LLM habilitando módulo inexistente no hardware (ex.: IoT no perfil `limited`) | Média | Alto | Validador determinístico pós-LLM força coerência com `platformCapabilities` (`sensoryEffectTypes`, `recognitionModules`, `extraVideoPlayers`) e sanitiza cores/temperaturas |
| Vazamento de `GEMINI_API_KEY` para o bundle cliente | Baixa | Crítico | Chave lida apenas no lado Node (`loadEnv(mode, process.cwd(), '')`), nunca prefixada com `VITE_` e `.env.local` mantido no `.gitignore` |

## 7. Consequências (Trade-offs Aceitos)
- **Ficou mais fácil:** Orquestrar a UI e os atuadores IoT com IA real (Gemini) mantendo 100% de previsibilidade e resiliência na demonstração ao vivo.
- **Ficou mais difícil:** Executar a inferência Gemini em hospedagem puramente estática sem servidor Node (aceito no escopo de PoC local via Vite; em produção exigiria Edge Function/BFF).

## 8. Comandos de Rollback
```bash
npm uninstall @google/genai
git checkout -- package.json package-lock.json vite.config.ts
rm -f src/server/orchestratorEngine.ts src/server/orchestratorMiddleware.ts src/services/orchestratorService.ts tests/fase-2-orchestrator.test.ts
npx tsc -b --noEmit && npm run build && npm run lint
```
