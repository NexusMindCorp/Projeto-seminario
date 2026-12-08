# Troubleshooting: Erro `EPERM` em `tsc -b` e `vitest` em Sandbox Restrito / Windows

- **Data:** 2026-12-08
- **Ambiente:** Windows / Terminal Sandboxed / TypeScript + Vite
- **Severidade:** Média
- **Status:** Resolvido *(referência preventiva do RAG)*

---

## 1. Descrição dos Sintomas e Erro
Em ambientes Windows com terminal sandboxed, `npx tsc -b --noEmit` pode falhar com `error TS5033: Could not write file '.../node_modules/.tmp/tsconfig.app.tsbuildinfo': EPERM`, e `npx vitest run` pode falhar com `EPERM: operation not permitted, open '.../node_modules/.vite-temp/vite.config.ts.timestamp-*.mjs'`.

## 2. Causa Raiz
O build incremental do TypeScript grava `.tsbuildinfo` em `node_modules/.tmp/` e o Vite/Vitest grava o config compilado em `node_modules/.vite-temp/`, caminhos que podem estar bloqueados para escrita em sandboxes restritos no Windows.

## 3. Solução Definitiva
Para validar tipagem dentro de sandbox restrito sem gravar cache incremental:
```bash
npx tsc -p tsconfig.app.json --noEmit --incremental false
```
Para Vitest/cobertura quando bloqueado por `.vite-temp`, executar no terminal local do desenvolvedor fora do sandbox.

## 4. Solução Alternativa (Workaround)
N/A.

## 5. Prevenção
Nunca considerar typecheck validado confiando em cache `.tsbuildinfo` antigo; quando `--incremental` falhar por permissão, desabilitá-lo explicitamente com `--incremental false`.
