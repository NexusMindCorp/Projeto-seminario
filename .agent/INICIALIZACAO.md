# 🚀 Inicialização e Índice Mestre (`.agent/INICIALIZACAO.md`)

- **Projeto:** `Projeto-seminario` (`projeto-seminario`)
- **Stack Detectada:** React `19.3.1` + React DOM `19.3.1` + TypeScript `~7.0.2` + Vite `8.4.0` + Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) + shadcn/ui `^4.24.1` (`base-nova`, `@base-ui/react`, `lucide-react`) + Oxlint `1.94.0`
- **Modo Operacional:** Greenfield (template inicial Vite + React + TypeScript)
- **Branch Ativa:** `main`
- **Plataforma Alvo:** Web (DOM / Browser)
- **Comando Oficial de Verificação de Integridade:** `npx tsc -b --noEmit && npm run lint` (ou `npm run build && npm run lint`)

---

## 🧭 Roteiro Rápido (Economia de Tokens)
1. Leia este índice e o plano mestre [`.agent/docs/plano-implementacao-poc.md`](docs/plano-implementacao-poc.md) no início de sessões com tarefas de implementação.
2. Consulte **apenas** os documentos em `.agent/rules/`, `.agent/features/` ou `.agent/decisions/` pertinentes à fase/subfase atual.
3. Atualize em tempo real os checkboxes e a Tabela de Rastreamento de [`.agent/docs/plano-implementacao-poc.md`](docs/plano-implementacao-poc.md) ao concluir cada subfase, e gere relatório local em `relatorios/YYYY-MM/` ao concluir a fase.
4. Localize símbolos no código via `git grep -n` e leia apenas os trechos necessários (*Symbol-First Lookup*).
5. Não execute compilador/build após edições exclusivas em arquivos Markdown (`.md`).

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
| `docs/` | Documentação consolidada do trabalho (enunciado, ideia, pitch Seminário 2, vídeos e resumos) | [`.agent/docs/`](docs/) |

---

## 📋 Tabela de Features e Fases da PoC
| Feature / Fase | Responsável | Status | Risco (RBT) | Especificação |
|:---|:---|:---|:---|:---|
| Inicialização do Projeto (Template React + Vite + TS) | Gianlucca Paiva | Concluído | Nível 1 | `src/App.tsx`, `src/main.tsx` |
| Setup Tailwind CSS v4 + shadcn/ui + Governança `.agent/` | Gianlucca Paiva | Concluído | Nível 1 | [`.agent/features/setup-tailwind-shadcn.md`](features/setup-tailwind-shadcn.md) |
| **Fase 1:** Fundação Normativa ABNT, Telemetria de Conteúdo e WebServices (`1.1` a `1.3`) | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fase-1-fundacao-abnt-metadados.md`](features/fase-1-fundacao-abnt-metadados.md) |
| **Fase 2:** Orquestração Autônoma IA, Máquina Ginga-HTML5 e Sala Externa IoT (`2.1` a `2.4`) | Gianlucca Paiva | Concluído | Nível 3 | [`.agent/features/fase-2-orquestracao-ia-ginga-iot.md`](features/fase-2-orquestracao-ia-ginga-iot.md) |
| **Fase 3:** Validação Integrada e Roteiro Cronometrado da Apresentação (`3.1`) | Gabriel Lineker & Gianlucca Paiva | Em Andamento | Nível 1 | [`.agent/features/fase-3-validacao-roteiro-apresentacao.md`](features/fase-3-validacao-roteiro-apresentacao.md) |
| **Fix `3.2`:** Calibragem de Timestamps dos Gols e Prefetch Preditivo da IA | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fix-calibragem-gols-prefetch-ia.md`](features/fix-calibragem-gols-prefetch-ia.md) |
| **Fix `3.3`:** Estabilização de Sincronia e Eliminação de Travamentos no 2º Player | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fix-sincronia-replay-segundo-player.md`](features/fix-sincronia-replay-segundo-player.md) |
| **Fix `3.4`:** Redesign Funcional do Multiview UHD e Alternância de Foco | Gabriel Lineker | Concluído | Nível 1 | [`.agent/features/fix-multiview-uhd-foco.md`](features/fix-multiview-uhd-foco.md) |
| **Fix `3.5`:** Replays Reais por Gol, Remoção Pré-Gol e HUD Limpo Ocultável | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fix-replays-reais-e-hud-limpo.md`](features/fix-replays-reais-e-hud-limpo.md) |
| **Fix `3.6`:** Replays Encadeados Multi-Ângulo, Áudio Fixo, Retorno Foco e IoT | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fix-replays-encadeados-foco-iot.md`](features/fix-replays-encadeados-foco-iot.md) |
| **Feat `3.7`:** HUD via Voz/Gestos e Tabela Pós-Jogo de Estatísticas Reais | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/feat-hud-multimodal-e-estatisticas-finais.md`](features/feat-hud-multimodal-e-estatisticas-finais.md) |
| **Feat `3.8`:** Integridade Pós-Jogo por Perfil e Resumo IA da Partida (Avançado) | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/feat-stats-perfil-e-resumo-ia.md`](features/feat-stats-perfil-e-resumo-ia.md) |
| **Feat `3.9`:** Estilização Broadcast Studio Dark Mode e Ergonomia UI/UX | Gabriel Lineker | Concluído | Nível 1 | [`.agent/features/feat-estilizacao-broadcast-studio.md`](features/feat-estilizacao-broadcast-studio.md) |
| **Fix `3.10`:** Sincronia Imediata IoT (Prefetch Compartilhado 6.5s e Resposta Rápida) | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fix-sincronia-iot-prefetch.md`](features/fix-sincronia-iot-prefetch.md) |
| **Feat `3.11`:** Sincronismo LED IoT (Vermelho Firme no Ataque → Pulso no Gol) | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/feat-efeito-led-ataque-e-gol.md`](features/feat-efeito-led-ataque-e-gol.md) |
| **Fix `3.12`:** Lookahead em Cadeia, Barramento Resiliente e Testes de Sincronia IoT | Gabriel Lineker | Concluído | Nível 2 | [`.agent/features/fix-sincronia-luzes-e-testes.md`](features/fix-sincronia-luzes-e-testes.md) |

---

## 🛠️ Comandos Operacionais Essenciais
| Ação | Comando |
|:---|:---|
| Servidor de desenvolvimento | `npm run dev` |
| Typecheck estático | `npx tsc -b --noEmit` |
| Build de produção (Typecheck + Vite) | `npm run build` |
| Linter (`oxlint`) | `npm run lint` |
| Testes automatizados (RBT Nível 2/3, `node:test`) | `node --test tests/*.test.ts` |
| Preview do build | `npm run preview` |
