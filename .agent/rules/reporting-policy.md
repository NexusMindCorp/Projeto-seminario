---
name: reporting-policy
description: Padrão de geração de relatórios de sessão e auditorias profundas (@audit-deep) em relatorios/<mes-ano>/ sem commit.
scope: universal
always_on: true
---

# Política de Relatórios

1. **Localização:** Relatórios de fim de sessão ou auditorias profundas (`@audit-deep`) devem ser salvos em `relatorios/<mes-ano>/` (ex.: `relatorios/2026-12/`).
2. **Não-Commitabilidade:** A pasta `relatorios/` nunca deve ser commitada no repositório principal (garantir presença em `.gitignore` ou `.git/info/exclude` caso seja gerada).
3. **Proporcionalidade:** Não gerar relatórios automaticamente em tarefas simples; criar apenas quando solicitado pelo usuário ou ao executar `@audit-deep`.
