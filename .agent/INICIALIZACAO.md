# 🚀 Inicialização e Índice Mestre (`.agent/INICIALIZACAO.md`)

- **Projeto:** `Projeto-seminario` (`projeto-seminario`)
- **Stack Detectada:** React `19.3.1` + React DOM `19.3.1` + TypeScript `~7.0.2` + Vite `8.4.0` + Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) + shadcn/ui `^4.24.1` (`base-nova`, `@base-ui/react`, `lucide-react`) + Oxlint `1.94.0`
- **Modo Operacional:** Greenfield (template inicial Vite + React + TypeScript)
- **Branch Ativa:** `main`
- **Plataforma Alvo:** Web (DOM / Browser)
- **Comando Oficial de Verificação de Integridade:** `npx tsc -b --noEmit && npm run lint` (ou `npm run build && npm run lint`)

---

## 🧭 Roteiro Rápido (Economia de Tokens)
1. Leia este índice no início de sessões com tarefas de implementação.
2. Consulte **apenas** os documentos em `.agent/rules/`, `.agent/features/` ou `.agent/decisions/` pertinentes à tarefa atual.
3. Localize símbolos no código via `git grep -n` e leia apenas os trechos necessários (*Symbol-First Lookup*).
4. Não execute compilador/build após edições exclusivas em arquivos Markdown (`.md`).

---

## 📁 Mapa de Diretórios
| Pasta | Finalidade | Link |
|:---|:---|:---|
| `rules/` | Políticas universais e diretrizes da stack | [`.agent/rules/`](rules/) |
| `features/` | Especificações de telas e funcionalidades | [`.agent/features/`](features/) |
| `decisions/` | Decisões arquiteturais (ADRs) e rollback | [`.agent/decisions/`](decisions/) |
| `troubleshooting/` | Registro de erros operacionais, build e causas raiz | [`.agent/troubleshooting/`](troubleshooting/) |
| `subagents/` | Definição do auditor `verificador-documentacao` | [`.agent/subagents/verificador-documentacao.md`](subagents/verificador-documentacao.md) |
| `skills/` | Skills locais do workspace | [`.agent/skills/verificador-documentacao/SKILL.md`](skills/verificador-documentacao/SKILL.md) |
| `condicoes-trab-estabelecidas/` | Condições estabelecidas do trabalho (enunciado, ideia, resumos) | [`.agent/condicoes-trab-estabelecidas/`](condicoes-trab-estabelecidas/) |

---

## 📋 Tabela de Features
| Feature | Status | Risco (RBT) | Especificação |
|:---|:---|:---|:---|
| Inicialização do Projeto (Template React + Vite + TS) | Concluído | Nível 1 | `src/App.tsx`, `src/main.tsx` |
| Setup Tailwind CSS v4 + shadcn/ui + Governança `.agent/` | Concluído | Nível 1 | [`.agent/features/setup-tailwind-shadcn.md`](features/setup-tailwind-shadcn.md) |

---

## 🛠️ Comandos Operacionais Essenciais
| Ação | Comando |
|:---|:---|
| Servidor de desenvolvimento | `npm run dev` |
| Typecheck estático | `npx tsc -b --noEmit` |
| Build de produção (Typecheck + Vite) | `npm run build` |
| Linter (`oxlint`) | `npm run lint` |
| Preview do build | `npm run preview` |
