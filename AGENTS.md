# 🤖 Diretrizes do Projeto para Agentes de IA (AGENTS.md)

> **Índice Mestre & Plano da PoC:** Leia [`.agent/INICIALIZACAO.md`](.agent/INICIALIZACAO.md) e o plano vivo [`.agent/docs/plano-implementacao-poc.md`](.agent/docs/plano-implementacao-poc.md) no início de sessões com tarefas de implementação.

## Stack & Ambiente
- **Projeto:** `Projeto-seminario`
- **Stack:** React `19.3.1` + React DOM `19.3.1` + TypeScript `~7.0.2` + Vite `8.4.0` + Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) + shadcn/ui `^4.24.1` (`base-nova`, `@base-ui/react`, `lucide-react`) + Oxlint `1.94.0`
- **Plataforma Alvo:** Web (Browser / DOM)
- **Validação de Código Obrigatória:** Execute `npx tsc -b --noEmit && npm run lint` (ou `npm run build && npm run lint`) exclusivamente após alterações em arquivos de código da stack (`.ts`, `.tsx`, `.css`). É expressamente proibido executar o compilador após edições exclusivas em arquivos de documentação Markdown (`.md`).

## Restrições Invioláveis
- NUNCA introduzir bibliotecas concorrentes às existentes sem ADR prévio em `.agent/decisions/` + aval humano.
- NUNCA instalar pacotes sem usar o gerenciador oficial da stack (`npm install`).
- NUNCA criar testes unitários para código puramente visual/UI (Nível 1 RBT).
- NUNCA ler arquivos inteiros desnecessariamente; usar Symbol-First Lookup (`git grep -n` + leitura fatiada).
- NUNCA recomendar ferramentas ou bibliotecas sem pesquisa ativa em tempo real (Active Research Mandate).
- NUNCA tratar o `README.md` como fonte normativa — em caso de conflito com `.agent/`, as políticas de governança prevalecem. Sinalizar divergências ao usuário.
- Dimensionar a documentação conforme a mudança: nota breve em registro existente para ajustes pequenos, especificação para features relevantes e ADR para decisões estruturais.
- SEMPRE atualizar em tempo real o plano mestre [`.agent/docs/plano-implementacao-poc.md`](.agent/docs/plano-implementacao-poc.md) durante o desenvolvimento: marcar `Em Andamento` ao iniciar uma fase/subfase, marcar os checkboxes `[x]` e a data na Tabela de Rastreamento imediatamente ao concluir cada subfase, e gerar relatório local da sessão em `relatorios/YYYY-MM/` ao concluir cada fase.
- SEMPRE executar a auditoria leve de segurança (`@audit-fast` da skill `security-audit`) sobre o delta dos arquivos tocados ao concluir a implementação de uma feature nova, registrando a validação antes de marcá-la como `Concluído`.
- SEMPRE invocar o subagente somente leitura `verificador-documentacao` (`.agent/subagents/verificador-documentacao.md`) ao término de cada fase ou feature para auditar se todas as documentações obrigatórias do projeto foram feitas, corrigindo qualquer pendência apontada (`Onde` e `Qual`) até obter `STATUS: APROVADO` antes de encerrar.
- Quando o usuário autorizar um commit ou aprovar a publicação de um commit existente, realizar o push em seguida para a branch/remoto autorizados, sem nova confirmação; respeitar pedido explícito de commit apenas local. Conferir o escopo dos commits pendentes e não inferir autorização para merge, tags ou force-push.

## Governança de Pastas
| Pasta | Quando Acessar |
|:---|:---|
| `.agent/rules/` | Consultar padrões, tipagem, políticas de teste, segurança e infraestrutura |
| `.agent/features/` | Planejar ou implementar nova funcionalidade |
| `.agent/decisions/` | Mudança de lib, roteamento ou infraestrutura (ADR obrigatório) |
| `.agent/troubleshooting/` | Erros de build, TypeScript, Vite ou lint |
| `.agent/subagents/` | Especificação e prompt do subagente `verificador-documentacao` |
| `.agent/skills/` | Skills locais do projeto (`verificador-documentacao/SKILL.md`) |
| `.agent/docs/` | Documentação consolidada do trabalho (enunciado, ideia, pitch Seminário 2, vídeos e transcrições/resumos) |
| `relatorios/` | Fim de sessão (versionado neste projeto por decisão explícita da equipe) |
