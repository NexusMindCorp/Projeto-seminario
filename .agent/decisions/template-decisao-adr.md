# ADR-NNN: [Título da Decisão]

- **Data:** YYYY-MM-DD
- **Status:** Proposto <!-- [Proposto | Aprovado | Implementado | Revertido | Substituído por [ADR: nome](link)] -->

> **Nota sobre imutabilidade:** Uma ADR aprovada nunca é reescrita retroativamente. Se o cenário mudar, crie uma nova ADR e atualize o status desta para `Substituído por [ADR: nome-da-nova-decisao]`.

---

## 1. Contexto e Motivação
Qual problema técnico, arquitetural ou de produto motivou esta decisão?

## 2. Decisão Arquitetural
O que foi decidido de forma clara e objetiva.

## 3. Alternativas Consideradas e Descartadas (Anti-Decisões)
Lista de abordagens avaliadas e rejeitadas com justificativa técnica — previne que agentes futuros reproponham soluções já descartadas:
- **Alternativa A:** Motivo técnico do descarte.
- **Alternativa B:** Motivo técnico do descarte.

## 4. Mapeamento de Arquivos
- `caminho/do/arquivo.ts` — papel na mudança.

## 5. Antes vs. Depois
```diff
- abordagem anterior
+ nova abordagem
```

## 6. Análise de Risco e Mitigação
| Risco | Probabilidade | Impacto | Mitigação |
|:---|:---|:---|:---|
| Risco 1 | Baixa/Média/Alta | Baixo/Médio/Alto | Ação mitigadora |

## 7. Consequências (Trade-offs Aceitos)
- **Ficou mais fácil:** ...
- **Ficou mais difícil:** ...

## 8. Comandos de Rollback
```bash
# Passo a passo objetivo para reverter a decisão com segurança
git revert <commit-hash>
npm run build && npm run lint
```
