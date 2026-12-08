---
name: infrastructure-change-policy
description: Inviolabilidade Brownfield, alinhamento Greenfield, auditoria de bibliotecas e exigência de ADR em .agent/decisions/.
scope: universal
always_on: true
---

# Política de Mudanças de Infraestrutura e Dependências

1. **Inviolabilidade Arquitetural (Brownfield vs. Greenfield):**
   - **Brownfield:** Não alterar arquitetura, design patterns, roteamento, estilização ou bibliotecas já adotadas sem pedido explícito do usuário.
   - **Greenfield:** Para decisões estruturais ainda abertas, apresentar Opção Recomendada + Alternativa Simplificada (KISS/YAGNI) com trade-offs e aguardar alinhamento antes de consolidar.

2. **Auditoria Antes de Instalar Bibliotecas:**
   - Reaproveitar recursos nativos da stack (React 19, TypeScript, Vite, CSS, Web APIs) antes de adicionar pacotes externos.
   - Verificar versões compatíveis com `package.json` atual e consultar documentação oficial atual (via Context7 MCP ou busca ativa) antes de recomendar ou instalar qualquer dependência.
   - Instalar exclusivamente via `npm install` (nunca editar `package.json` manualmente para versões).

3. **ADR Obrigatório em `.agent/decisions/`:**
   - Qualquer mudança de biblioteca concorrente, roteamento, gerenciador de estado, estratégia de build, autenticação ou infraestrutura exige registro prévio em `.agent/decisions/ADR-NNN-<slug>.md` com seção de **Alternativas Descartadas (Anti-Decisões)** e aprovação humana.
