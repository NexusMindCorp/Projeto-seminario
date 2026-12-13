---
name: code-guidelines
description: Diretrizes de código para React 19 + TypeScript 7 + Vite 8 + Oxlint neste projeto web.
scope: project-specific
always_on: true
---

# Diretrizes de Código (React 19 + TypeScript + Vite)

## Stack Homologada
- **Runtime Web:** React `^19.3.1` + React DOM `^19.3.1` (DOM/Browser — **não** React Native/Expo)
- **Linguagem:** TypeScript `~7.0.2` (`erasableSyntaxOnly: true`, `verbatimModuleSyntax: true`, `noUnusedLocals: true`, `noUnusedParameters: true`)
- **Bundler / Dev Server:** Vite `^8.4.0` (`@vitejs/plugin-react` com Oxc)
- **Linter:** Oxlint `^1.94.0` (`react/rules-of-hooks: error`, `react/only-export-components: warn`)

## Regras de Tipagem e Sintaxe (TypeScript 7)
1. **Zero `any`:** Use `unknown` com type guards ou `interface`/`type` explícitos para props, estados e contratos de API.
2. **`verbatimModuleSyntax` e `erasableSyntaxOnly`:**
   - Use `import type { ... }` para importações exclusivamente de tipos.
   - Evite recursos TS não apagáveis (como `enum` tradicional ou parameter properties em construtores); prefira `as const` objects e union types.
3. **Nomenclatura e Isomorfismo:** Componentes React em `PascalCase`, hooks customizados prefixados com `use` (`useTransmissaoAdaptativa`), utilitários/serviços em `camelCase`. Na Fase 2+, adotar identificadores de domínio/componentes em português claro, preservando estritamente em inglês os atributos normativos da ABNT NBR 25608:2025. Em serviços compartilhados entre testes Node (`tsconfig.node.json` sem DOM) e browser, usar `globalThis` em vez de `window`.

## Regras de React 19 e UI/UX
1. **Regras de Hooks (`oxlint`):** Respeite estritamente `react/rules-of-hooks` e `react/only-export-components`.
2. **Separação UI vs. Dados:** Componentes visuais não devem montar URLs ou chamar `fetch` diretamente; encapsule chamadas HTTP em serviços/hooks tipados.
3. **4 Estados Obrigatórios em Telas Assíncronas:** `Loading` (sem layout shift), `Empty` (orientativo), `Error` (`role="alert"`, mensagem clara) e `Success`.
4. **Acessibilidade e Ergonomia:** Labels explícitos (`<label htmlFor="...">`), foco visível (`:focus-visible`), prevenção de duplo submit em formulários e `font-variant-numeric: tabular-nums` para valores numéricos/monetários alinhados.
5. **Padrões Idiomáticos (Sem Overengineering OOP):**
   - Use ES Modules (`export const client = ...`) como Singleton idiomático em vez de classes artificiais com `getInstance()`.
   - Use wrappers declarativos de rota (Protection Proxy) apenas para UX/navegação; autorização definitiva deve residir sempre no servidor/API/RLS.
   - Se o projeto crescer com padrões GoF explícitos, centralize-os em `src/patterns/<padrao>/` em vez de dispersá-los nos hooks.
