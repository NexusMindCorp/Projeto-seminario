# Feature: Fase 3 — Validação Integrada e Roteiro Cronometrado da Apresentação

- **Data de Registro:** 2026-12-12
- **Responsáveis:** Gabriel Lineker & Gianlucca Paiva
- **Status:** Concluído (`2026-12-16`)
- **Classificação de Risco (RBT):** Nível 1 (Validação Ponta a Ponta e Documentação de Apresentação)
- **Plano Mestre Vinculado:** [`.agent/docs/plano-implementacao-poc.md`](../docs/plano-implementacao-poc.md)
- **Comando de Validação:** Revisão documental + `verificador-documentacao` (executar `npm run build && npm run lint` apenas se houver ajuste fino em código `.ts`/`.tsx`/`.css`)

---

## 1. Visão Geral
Executar o ensaio integrado da PoC nos 3 perfis de receptor com a janela externa `/?view=iot` lado a lado e produzir o roteiro oficial cronometrado de apresentação síncrona (limite máximo de 15 minutos) em `.agent/docs/roteiro-apresentacao-seminario3.md` (Subfase `3.1`).

## 2. Não-Objetivos (Non-Goals)
- [ ] Não adicionar novas features ou bibliotecas fora do escopo estabilizado nas Fases 1 e 2.
- [ ] Não ultrapassar o teto de 15 minutos estipulado no enunciado oficial de Seminários 3.

## 3. UI/UX e Consistência Arquitetural
- Garantir que todos os rótulos visíveis na Bancada Broadcast e na Janela da Sala Inteligente correspondam exatamente à terminologia usada no roteiro de fala dos apresentadores.

## 4. Acessibilidade
- Conferência visual de legibilidade/contraste para compartilhamento de tela em chamada síncrona (Google Meet / projeção).

## 5. Desempenho e Segurança
- Conferir que nenhuma chave `.env.local` aparece em tela durante a demonstração e registrar `@audit-fast` final.

## 6. Arquivos Tocados (Realizados)
- `.agent/docs/roteiro-apresentacao-seminario3.md`
- `.agent/docs/slides-apresentacao-seminario3.md`
- `.agent/docs/AdaptiveDTV+ AI - Apresentacao Seminario 3.pptx`
- `.agent/docs/AdaptiveDTV+ AI - Apresentacao Seminario 3.pdf`
- `.agent/docs/backup-slides/` (cópia integral de backup da versão textual anterior dos slides)
- `.agent/docs/plano-implementacao-poc.md`
- `.agent/INICIALIZACAO.md`
- `relatorios/2026-12/sessao-2026-12-13-fase-3-validacao-roteiro.md`
- `relatorios/2026-12/sessao-2026-12-16-fase-3-fechamento.md`
- `relatorios/2026-12/sessao-2026-12-16-slides-visuais-e-validacao-final.md`
- `README.md`

## 7. Matriz de Risco
| Componente / Fluxo Afetado | Impacto | Mitigação |
|:---|:---|:---|
| Estouro do tempo máximo de 15 minutos na banca | Alto | Cronometrar blocos por minuto com margens de segurança e usar os botões de salto rápido para o momento do Gol |

## 8. Validação
- [x] Revisão final dos slides (`.pptx`/`.pdf`), roteiro e entrega alinhada em `2026-12-16` com fechamento definitivo da Fase 3 (`3.1`–`3.12`)
- [x] Relatório consolidado gerado em `relatorios/2026-12/sessao-2026-12-16-fase-3-fechamento.md`
- [x] Roteiro completo salvo em `.agent/docs/roteiro-apresentacao-seminario3.md` e slides em `.agent/docs/slides-apresentacao-seminario3.md` cobrindo demo, arquitetura, APIs, evidências reais da IA e limitações/mockups
- [x] Auditoria rápida `@audit-fast` registrada nesta especificação
- [x] Subagente `verificador-documentacao` com `STATUS: APROVADO`
- [x] Relatório final de sessão gerado em `relatorios/2026-12/sessao-2026-12-13-fase-3-validacao-roteiro.md`

### Registro da Auditoria Diferencial `@audit-fast` Final (2026-12-16)
- **Proteção de Segredos:** Conferido que `.env` permanece ignorado pelo `.gitignore` e ausente dos commits e da documentação gerada (nenhuma chave ou token exposto no `README.md`, roteiro, slides `.md`/`.pptx`/`.pdf` ou relatórios).
- **Segurança em Tela Compartilhada:** Roteiro instrui explicitamente na Seção 1 a nunca abrir `.env` durante a apresentação síncrona; inspetor JSON da bancada exibe apenas `platformCapabilities` + `sceneEvent` + `OrchestrationPlan` (sem credenciais).
- **Achados `CONFIRMED` abertos:** Nenhum (`0`).

## 9. Procedimento de Rollback
1. Reverter alterações em `.agent/docs/roteiro-apresentacao-seminario3.md` caso haja reestruturação da ordem de apresentação.
