---
name: feature-lifecycle-policy
description: Ciclo de vida obrigatório de features (Planejado -> Em Andamento -> Concluído) com validação estática, @audit-fast e verificador-documentacao.
scope: universal
always_on: true
---

# Política de Ciclo de Vida de Features

Toda feature relevante implementada no projeto deve seguir o ciclo:

1. **Planejado:**
   - Criar especificação em `.agent/features/<slug>.md` usando `.agent/features/template-feature.md`, definindo **Não-Objetivos (Non-Goals)**, classificação de risco (RBT) e plano de rollback.
   - Registrar a feature na tabela de `.agent/INICIALIZACAO.md` com status `Planejado`.
   - Para ajustes pequenos em comportamento já existente, basta nota breve no registro existente (documentação proporcional).

2. **Em Andamento:**
   - Atualizar o status para `Em Andamento` na spec e em `.agent/INICIALIZACAO.md`.
   - Implementar respeitando `.agent/rules/code-guidelines.md` e `.agent/rules/security-policy.md`.

3. **Concluído:**
   - Executar validação estática (`npx tsc -b --noEmit` ou `npm run build`) e linter (`npm run lint`) após alterações em código `.ts`/`.tsx`. Nunca rodar build/compilador após edições exclusivas em `.md`.
   - Executar testes proporcionais ao nível RBT (quando aplicável).
   - Executar auditoria rápida de segurança (`@audit-fast` da skill `security-audit`) sobre o delta dos arquivos tocados e registrar o resultado.
   - Invocar o subagente somente leitura `verificador-documentacao` (`.agent/subagents/verificador-documentacao.md`) e corrigir qualquer pendência até obter `STATUS: APROVADO`.
   - Só então marcar a feature como `Concluído` na spec e em `.agent/INICIALIZACAO.md`.
