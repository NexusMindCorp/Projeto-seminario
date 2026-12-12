---
name: testing-policy
description: Matriz de testes baseada em risco (RBT) em 3 níveis e validação estática TypeScript-first para React + Vite.
scope: universal
always_on: true
---

# Política de Testes (Matriz RBT)

1. **Validação Estática Obrigatória (Sempre após alterar código):**
   - Typecheck: `npx tsc -b --noEmit` (ou `npm run build` para validar bundle Vite + TypeScript).
   - Lint: `npm run lint` (`oxlint`).

2. **Matriz de Testes por Risco (RBT):**
   - **Nível 1 — Visual / UI Pura (Baixo Risco):** Estilos, layout CSS, textos estáticos e componentes puramente apresentacionais. **Proibido** criar testes unitários ou snapshots frágeis; validar via compilador estático e inspeção visual no `npm run dev`.
   - **Nível 2 — Lógica Pura (Médio Risco):** Funções utilitárias, formatadores, parsers, validadores de schema, hooks puros e máquinas de estado. Testes unitários determinísticos (padrão AAA: *Arrange, Act, Assert*), zero I/O real.
   - **Nível 3 — Fronteira Crítica (Alto Risco):** Fluxos de formulário críticos, integração HTTP/API, autenticação e persistência. Testes de integração direcionados mockando apenas a borda externa.

3. **Padrões Práticos para Vitest (quando adotado no projeto):**
   - **Nota de Setup Atual:** O projeto ainda não possui `vitest` / `@testing-library/react` instalado em `package.json`. Testes de lógica pura e fronteira HTTP sem DOM (Níveis 2 e 3 RBT) podem utilizar o runner nativo do Node 24 (`node --test tests/*.test.ts` com `node:test` e `node:assert/strict`) sem dependências externas. Caso testes de hooks/DOM em React sejam solicitados (ex.: na Fase 2), alinhar a adoção do **Vitest** (preferência pela integração nativa com Vite 8) via ADR antes de instalar.
   - **Execução Cirúrgica e Tempo Determinístico:** Rodar apenas o arquivo afetado (`npx vitest run <arquivo> --silent`) após validar `tsc`. Usar `vi.useFakeTimers()` para backoff/datas em vez de `sleep`/`setTimeout` real.
   - **Isolamento de Globais Vite:** Isolar globais injetadas via `define` no `vite.config.ts` dentro de `setupTests.ts` usando `vi.stubGlobal(...)` e manter chaves reais fora dos testes.
   - **Cobertura Focada (`@vitest/coverage-v8`):** Manter `@vitest/coverage-v8` na mesma versão major/minor do `vitest` e restringir `test.coverage.include` apenas às camadas de lógica pura/domínio (Níveis 2 e 3 RBT), nunca medindo cobertura global de UI Nível 1.
