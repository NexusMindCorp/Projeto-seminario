# Feature: Estabilização do Lookahead em Cadeia e Testes de Sincronia IoT (`3.12`)

- **Data de Registro:** 2026-12-16
- **Responsável:** Gabriel Lineker (Execução Assistida)
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 2 (Orquestração Lookahead Sequencial, Barramento Sensorial Multi-Janela e Consistência Temporal)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md) (Subfase `3.12`)
- **Comando de Validação:** `npx tsc -b --noEmit && npm run build && npm run lint && node --test tests/*.test.ts`

---

## 1. Visão Geral e Diagnóstico Real
Diagnóstico ao vivo na API Gemini (`gemini-3.5-flash-lite`) constatou latências reais entre **5,2 s e 13,4 s** (incluindo *timeout* de `8000 ms` com *fallback* em `8029 ms` na `scene-01`), superiores à janela anterior de `6,5 s` do *lookahead* e superiores à duração total de cenas curtas pré-gol (`scene-07`: `8 s`). Isso fazia variações de luz/ar-condicionado na `/?view=iot` chegarem após a transição no player principal.

Correções previstas:
1. **Lookahead sequencial em cadeia (`useAdaptiveBroadcast.ts`):** assim que a cena ativa estabiliza (`isPlanSynced && orchestrationStatus === 'ready'`), pré-aquecer imediatamente `nextScene` (`+1`) e, após sua resolução (sem rajada paralela), pré-aquecer `scenes[index + 2]` (`+2`), garantindo antecedência de **15–30 s** antes de transições de ataque/gol mesmo com latência real elevada do Gemini.
2. **Pré-aquecimento nos marcadores de gol da barra de tempo (`VideoLayer.tsx`) + `onSeeked`:** conectar `onPrefetchSceneById` no `hover`/`focus` dos marcadores de gol da timeline e disparar `onTimeUpdate` imediato no evento `onSeeked`.
3. **Resiliência do barramento sensorial e resposta visual instantânea (`sensoryBusService.ts`, `SmartRoomWindow.tsx`, `broadcast-metadata.json`):**
   - Assinar também eventos `storage` no barramento sensorial (além de `BroadcastChannel`) com deduplicação na `SmartRoomWindow.tsx`;
   - Uniformizar transição térmica da barra do AC (`duration-150`) com a da luminária;
   - Alinhar `editorialSensoryHint.lightPattern = "flash"` nos 3 gols (`scene-02`, `scene-05`, `scene-08`) para consistência visual mesmo em fallback determinístico.
4. **Testes automatizados (RBT Nível 2):** cobrir progressão ataque (`steady` vermelho) → gol (`flash`) no prompt/motor, barramento multi-canal e consistência dos 3 gols no manifesto.

## 2. Não-Objetivos (Non-Goals)
- [ ] Não enviar `editorialSensoryHint` no prompt da LLM e não sobrescrever a autonomia da IA em modo live.
- [ ] Não disparar rajada paralela de requisições contra o Gemini (máximo de 1 *prefetch* sequencial em voo por vez).

## 3. UI/UX e Consistência Arquitetural
- Redução visual da barra térmica do AC para `duration-150` eliminando atraso perceptível na `SmartRoomWindow.tsx`.
- Hover/focus nos marcadores de gol da timeline do player alinhado ao comportamento dos atalhos rápidos.

## 4. Acessibilidade
- Preservação de foco/teclado nos marcadores da timeline e `prefers-reduced-motion` em `src/index.css`.

## 5. Desempenho e Segurança
- Lookahead em cadeia estritamente sequencial (evita `429` no Gemini) reaproveitando `planCacheRef` e `prefetchPromisesRef`.
- [x] Auditoria Rápida (`@audit-fast`, 2026-12-16): Revisão diferencial sobre `useAdaptiveBroadcast.ts`, `VideoLayer.tsx`, `BroadcastWorkbench.tsx`, `sensoryBusService.ts`, `SmartRoomWindow.tsx`, `broadcast-metadata.json` e `tests/fase-2-orchestrator.test.ts` — **0 achados `CONFIRMED`** (escuta `storage` valida JSON e passa integralmente por `ehMensagemBarramentoSensorial` + regex `#RRGGBB`, encadeamento `+1 -> +2` é estritamente sequencial sob `AbortController`, sem segredos expostos e sem `dangerouslySetInnerHTML`).

## 6. Arquivos Tocados
- `src/hooks/useAdaptiveBroadcast.ts`
- `src/components/tv/VideoLayer.tsx`
- `src/components/workbench/BroadcastWorkbench.tsx`
- `src/services/sensoryBusService.ts`
- `src/components/iot/SmartRoomWindow.tsx`
- `src/data/broadcast-metadata.json`
- `tests/fase-2-orchestrator.test.ts`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
| :--- | :--- | :--- |
| Saturação de cota Gemini por lookahead duplo | Médio | Encadeamento estritamente sequencial (`+2` só inicia após `+1` resolver) e cancelamento via `AbortController` na troca de perfil/memória |
| Eventos duplicados entre `BroadcastChannel` e `storage` | Baixo | Deduplicação por chave `timestampIso|sceneId|profileId` na recepção da `SmartRoomWindow.tsx` |

## 8. Validação
- [x] `npx tsc -b --noEmit && npm run build && npm run lint` sem erros
- [x] Regressão `node --test tests/*.test.ts` com novos casos de sincronia/luzes (27/27 aprovados em 8 suítes)
- [x] Auditoria rápida `@audit-fast` registrada
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os arquivos listados na seção 6 via `git checkout`.
2. Reexecutar `npx tsc -b --noEmit && npm run lint && node --test tests/*.test.ts`.
