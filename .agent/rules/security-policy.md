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
6. **Segurança de Integrações LLM e Mensageria Cross-Window:**
   - Manter chaves de API LLM (`GEMINI_API_KEY`, `ALT_LLM_API_KEY`) exclusivamente no lado Node (`vite.config.ts` via `loadEnv` sem prefixo `VITE_`), impondo limite de tamanho de corpo (ex.: `64 KB`) e allowlist de protocolo (`https:` ou `http://localhost|127.0.0.1`) contra SSRF.
   - Validar toda saída estruturada da LLM contra limites físicos reais do receptor e faixas seguras (`#RRGGBB`, números finitos), atribuindo metadados de telemetria (`providerSource`, `latencyMs`) exclusivamente no servidor.
   - Validar mensagens recebidas via `BroadcastChannel` / `localStorage` com type guard estrito antes de renderizar estilos dinâmicos e usar `noopener,noreferrer` em `window.open`.
