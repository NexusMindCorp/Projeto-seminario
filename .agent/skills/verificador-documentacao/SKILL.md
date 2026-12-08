---
name: verificador-documentacao
description: Skill local do projeto para definir e invocar o subagente somente leitura verificador-documentacao ao término de cada feature ou fase.
---

# Verificador de Documentação (`.agent/` Gate)

Ao término de cada feature relevante ou fase de implementação — **antes** de marcar como `Concluído` ou publicar o encerramento ao usuário:

1. Defina o subagente somente leitura (se ainda não definido na sessão) usando `define_subagent` com:
   - `Name`: `"verificador-documentacao"`
   - `EnableWriteTools`: `false`
   - `EnableSubagentTools`: `false`
   - `EnableMCPTools`: `false`
   - `SystemPrompt`: instruções de `.agent/subagents/verificador-documentacao.md`
2. Invoque com `invoke_subagent` (ou `send_message` se já ativo) informando os arquivos tocados e o slug da feature/fase.
3. Se retornar `STATUS: PENDENTE`, corrija cada item apontado (**Onde** e **Qual**) e reenvie para validação até obter `STATUS: APROVADO`.
