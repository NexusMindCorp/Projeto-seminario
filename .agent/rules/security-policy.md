---
name: security-policy
description: Guardrails de segurança OWASP Top 10 para React/TypeScript/Web e integração com @audit-fast/@audit-deep.
scope: universal
always_on: true
---

# Política de Segurança (OWASP Top 10)

1. **Zero Segredos Hardcoded:** Nunca incluir chaves de API, tokens, senhas ou credenciais em `src/` ou em variáveis `VITE_*` que sejam expostas no bundle público do navegador quando exigirem sigilo de servidor.
2. **Armazenamento Seguro no Cliente:** Nunca armazenar segredos sensíveis ou tokens de alto privilégio em `localStorage`/`sessionStorage` sem necessidade e avaliação de risco XSS.
3. **Comunicação TLS Obrigatória:** Endpoints externos e APIs devem usar `https://` em produção.
4. **Sanitização e Prevenção de XSS (React 19):**
   - Aproveitar o auto-escaping nativo do React 19; evitar `dangerouslySetInnerHTML` e manipulação direta de `innerHTML`. Enquanto não houver renderização de HTML bruto, dispensar dependências como `DOMPurify`.
   - Validar protocolos de URL fornecidas por usuário ou API externa com allowlist estrita (`http:` / `https:`), bloqueando `javascript:` e `data:`.
   - Remover `\u0000` e caracteres de controle invisíveis na entrada sem aplicar HTML-escaping antes de persistir dados (evitando corromper conteúdo legítimo); aplicar HTML Entity Encoding apenas em saídas HTML literais (ex.: templates de e-mail).
5. **Higiene de Produção e Auditoria:**
   - Remover logs de debug sensíveis antes de concluir.
   - Executar `@audit-fast` (skill `security-audit`) sobre o delta dos arquivos tocados ao concluir cada feature.
