# 🧭 Estrutura da Governança `.agent/` (Guia Rápido)

Guia de consulta rápida para humanos sobre o que fica em cada pasta da governança.

## Resumo por Pasta
| Pasta / Arquivo | O que fica aqui | Quando usar |
|:---|:---|:---|
| `AGENTS.md` (raiz) | Regras críticas de entrada para qualquer agente de IA | Lido automaticamente no início |
| `.agent/INICIALIZACAO.md` | Índice mestre, stack, comandos reais e tabela de features | Ponto de partida de cada sessão |
| `.agent/rules/` | Políticas contínuas (`universal` e `project-specific`) | Padrões de código, testes, segurança e infra |
| `.agent/features/` | Especificações de funcionalidades (`kebab-case.md`) | Antes de implementar feature relevante |
| `.agent/decisions/` | ADRs (`ADR-NNN-titulo-kebab-case.md`) com Anti-Decisões | Mudanças de arquitetura, libs ou padrões |
| `.agent/troubleshooting/` | Causas raiz e soluções de erros (`slug-kebab-case.md`) | Após resolver bugs/erros de build |
| `.agent/subagents/` | Prompt do subagente `verificador-documentacao` | Auditoria documental antes de concluir fase |
| `.agent/skills/` | Skills locais do projeto | Ativação do `verificador-documentacao` |
| `.agent/docs/` | Enunciado, ideia do projeto, pitch/roteiro do Seminário 2, vídeos e transcrições/resumos | Consultar requisitos, materiais de referência e escopo estabelecido |

## Nomenclatura Recomendada
- Use **`kebab-case`** para todos os arquivos `.md` dentro de `.agent/` (exceto `INICIALIZACAO.md`, `ESTRUTURA_AGENT.md`, `SKILL.md` e `AGENTS.md`).
- Para ADRs: `ADR-001-nome-da-decisao.md`.

## Fluxo de Trabalho
```text
[Planejado: .agent/features/<slug>.md]
        │
        ▼
[Em Andamento: Implementação seguindo .agent/rules/]
        │
        ▼
[Validação: tsc + oxlint + testes RBT + @audit-fast]
        │
        ▼
[Auditoria: verificador-documentacao -> STATUS: APROVADO]
        │
        ▼
[Concluído: Atualizar .agent/INICIALIZACAO.md]
```
