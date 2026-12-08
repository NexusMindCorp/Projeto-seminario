# Troubleshooting: `TS5102` (`baseUrl` no TypeScript 7) e `__dirname` no Vite 8 ao configurar alias `@/*`

- **Data:** 2026-12-08
- **Sintoma:**
  1. `npx tsc -b --noEmit` falhou com `tsconfig.app.json:13:5 - error TS5102: Option 'baseUrl' has been removed. Please remove it from your configuration.`
  2. `vite build` emitiu aviso de que `__dirname` em `vite.config.ts` não é suportado pelo `configLoader: 'native'` futuro do Vite 8, recomendando `import.meta.dirname`.
- **Causa Raiz:**
  - A documentação padrão do `shadcn/ui` sugere `"baseUrl": "."` em `tsconfig.json` / `tsconfig.app.json`, porém o TypeScript `~7.0.2` removeu a opção `baseUrl` e resolve `paths` diretamente a partir da localização do `tsconfig`.
  - Em ESM com Vite `8.4.0`, `import.meta.dirname` substitui `__dirname` sem exigir fallback legado.
- **Solução Aplicada:**
  1. Removido `"baseUrl": "."` de `tsconfig.json` e `tsconfig.app.json`, mantendo apenas `"paths": { "@/*": ["./src/*"] }`.
  2. Substituído `path.resolve(__dirname, './src')` por `path.resolve(import.meta.dirname, './src')` em `vite.config.ts`.
- **Validação:** `npx tsc -b --noEmit && npm run build && npm run lint` executado com 0 erros e sem avisos do Vite.
