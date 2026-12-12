---
name: reporting-policy
description: Padrão de geração de relatórios de sessão e auditorias profundas (@audit-deep) em relatorios/<mes-ano>/ sem commit.
scope: universal
always_on: true
---

# Política de Relatórios

1. **Localização:** Relatórios de fim de sessão ou auditorias profundas (`@audit-deep`) devem ser salvos em `relatorios/<mes-ano>/` (ex.: `relatorios/2026-12/`).
2. **Versionamento neste Projeto:** Por decisão explícita dos autores em `2026-12-12`, a pasta `relatorios/` é versionada no repositório para facilitar o handoff entre a dupla (exceção registrada à regra padrão de não-commitabilidade). Mantém-se o cuidado de nunca incluir segredos ou tokens nos relatórios.
3. **Proporcionalidade:** Não gerar relatórios automaticamente em tarefas simples; criar apenas quando solicitado pelo usuário ou ao executar `@audit-deep`.
