# Feature: [Nome da Feature]

- **Data de Registro:** YYYY-MM-DD
- **Status:** Planejado <!-- [Planejado | Em Andamento | Concluído] -->
- **Classificação de Risco (RBT):** Nível 2 <!-- [Nível 1 (Visual) | Nível 2 (Lógica Pura) | Nível 3 (Crítico/Integração)] -->
- **Comando de Validação:** `npm run build && npm run lint`

---

## 1. Visão Geral
Descreva objetivamente o que esta feature entrega e qual problema resolve.

## 2. Não-Objetivos (Non-Goals)
Liste explicitamente o que esta feature **NÃO** deve implementar para prevenir *feature creep* e acoplamento acidental:
- [ ] Item fora de escopo 1
- [ ] Item fora de escopo 2

## 3. UI/UX e Consistência Arquitetural
- Estados de tela previstos (Loading, Empty, Error, Success).
- Aderência aos tokens e padrões existentes no projeto.

## 4. Acessibilidade
- Labels explícitos em inputs (`<label htmlFor="...">`), foco visível (`:focus-visible`), contraste e navegação por teclado (`Tab` / `Enter` / `Escape`).

## 5. Desempenho e Segurança
- Mitigação de re-renders desnecessários, validação de entradas e sanitização de URLs/dados.
- Verificação `@audit-fast` sobre o delta ao concluir.

## 6. Arquivos Tocados
- `src/...`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
|:---|:---|:---|
| Exemplo | Baixo / Médio / Alto | Como mitigar |

## 8. Validação
- [ ] `npx tsc --noEmit` (ou `npm run build`) sem erros
- [ ] `npm run lint` (`oxlint`) sem erros
- [ ] Testes proporcionais ao nível RBT (se aplicável)
- [ ] Auditoria rápida `@audit-fast` registrada
- [ ] Subagente `verificador-documentacao` com `STATUS: APROVADO`

## 9. Procedimento de Rollback
1. Reverter os arquivos listados na seção 6 (`git checkout -- <arquivos>` ou `git revert <commit>`).
2. Reexecutar `npm run build && npm run lint` para confirmar integridade.
