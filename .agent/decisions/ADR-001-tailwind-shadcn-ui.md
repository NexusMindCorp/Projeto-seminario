# ADR-001: Adoção de Tailwind CSS v4 e shadcn/ui na Stack

- **Data:** 2026-12-08
- **Status:** Implementado

> **Nota sobre imutabilidade:** Uma ADR aprovada nunca é reescrita retroativamente. Se o cenário mudar, crie uma nova ADR e atualize o status desta para `Substituído por [ADR: nome-da-nova-decisao]`.

---

## 1. Contexto e Motivação
O projeto `Projeto-seminario` foi iniciado com o template React + Vite + TypeScript sem biblioteca de estilização ou sistema de componentes UI definido. Para construir a interface da aplicação com produtividade, acessibilidade e consistência visual, tornou-se necessário adotar um stack de estilização e componentes reutilizáveis.

## 2. Decisão Arquitetural
Adotar **Tailwind CSS v4** (`tailwindcss ^4.3.5` + `@tailwindcss/vite ^4.3.5`) integrado diretamente ao Vite via plugin oficial, combinado com **shadcn/ui** (`shadcn ^4.24.1`, preset `base-nova`, primitivos `@base-ui/react ^1.9.0`, ícones `lucide-react ^1.89.0` e `tw-animate-css ^1.4.0`).

Configurações associadas:
- Alias `@/*` apontando para `./src/*` em `tsconfig.json`, `tsconfig.app.json` (sem `baseUrl`, removido no TypeScript 7) e `vite.config.ts` (usando `import.meta.dirname`).
- Tokens CSS e tema configurados em `src/index.css` com `@import "tailwindcss";` e variáveis CSS geradas pelo `shadcn init`.

## 3. Alternativas Consideradas e Descartadas (Anti-Decisões)
- **CSS Modules / CSS puro manual:** Descartado por aumentar o custo de manutenção de tokens, responsividade e variantes de componentes em um projeto com múltiplas telas.
- **Tailwind CSS v3 via PostCSS:** Descartado porque o `@tailwindcss/vite` v4 oferece integração nativa com Vite 8, zero `tailwind.config.js` obrigatório e build mais rápido.
- **Bibliotecas de componentes fechadas (MUI, Ant Design):** Descartadas em favor do modelo de código-fonte local do `shadcn/ui`, que permite customização direta em `src/components/ui/` sem acoplamento a temas opinativos externos.

## 4. Mapeamento de Arquivos
- `package.json` — adição das dependências do Tailwind CSS v4 e shadcn/ui.
- `vite.config.ts` — registro do plugin `tailwindcss()` e alias `@`.
- `tsconfig.json` / `tsconfig.app.json` — mapeamento `paths` para `@/*`.
- `components.json` — configuração do CLI do `shadcn/ui`.
- `src/index.css` — importação do Tailwind v4 e variáveis de tema.
- `src/lib/utils.ts` — utilitário `cn` gerado pelo `shadcn/ui`.
- `src/components/ui/button.tsx` — componente base `Button` gerado na inicialização.

## 5. Antes vs. Depois
```diff
- Estilização via CSS padrão do template Vite (src/index.css / src/App.css) sem design system
+ Tailwind CSS v4 (@tailwindcss/vite) + shadcn/ui (base-nova / @base-ui/react) com alias @/*
```

## 6. Análise de Risco e Mitigação
| Risco | Probabilidade | Impacto | Mitigação |
|:---|:---|:---|:---|
| Incompatibilidade de `baseUrl` no TypeScript 7 (`TS5102`) | Alta (ocorrida) | Médio | Removido `baseUrl` mantendo apenas `paths: { "@/*": ["./src/*"] }` em `tsconfig.json` e `tsconfig.app.json` |
| Aviso de `oxlint` (`only-export-components`) em `button.tsx` | Alta (ocorrida) | Baixo | Padrão gerado pelo `shadcn/ui`; 0 erros no lint, monitorar caso evolua para regra estrita |

## 7. Consequências (Trade-offs Aceitos)
- **Ficou mais fácil:** Criar interfaces consistentes, responsivas e acessíveis usando utilitários Tailwind v4 e componentes copiáveis do `shadcn/ui`.
- **Ficou mais difícil:** Introduzir outra biblioteca de UI/CSS concorrente sem nova ADR, mantendo a disciplina de unicidade de stack.

## 8. Comandos de Rollback
```bash
git checkout -- package.json package-lock.json vite.config.ts tsconfig.json tsconfig.app.json src/index.css
rm -rf components.json src/lib/utils.ts src/components/ui
npm install
npm run build && npm run lint
```
