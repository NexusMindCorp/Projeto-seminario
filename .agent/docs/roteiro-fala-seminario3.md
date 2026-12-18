# Roteiro de Fala — Seminário 3: AdaptiveDTV+ AI (Apresentação Online + Demo Ao Vivo)

- **Apresentadores:** Gianlucca Ávila Pache de Paiva (**condutor principal e operador da demo**) & Gabriel Lineker Francisco (**apoio normativo ABNT, arquitetura, evidências e transparência**)
- **Duração Estimada:** **~14m00s** (dentro do limite máximo de **15 minutos**, com **1m00s** de margem de segurança)
- **Tema:** Orquestração Dinâmica de Interfaces, Multimídia e IoT na TV 3.0 baseada em Capacidades da Plataforma com Inteligência Artificial
- **Slides de Apoio:** [`AdaptiveDTV+ AI - Apresentacao Seminario 3.pptx`](AdaptiveDTV%2B%20AI%20-%20Apresentacao%20Seminario%203.pptx) · [`AdaptiveDTV+ AI - Apresentacao Seminario 3.pdf`](AdaptiveDTV%2B%20AI%20-%20Apresentacao%20Seminario%203.pdf) · [`slides-apresentacao-seminario3.md`](slides-apresentacao-seminario3.md)
- **Guia Técnico Complementar (inalterado):** [`roteiro-apresentacao-seminario3.md`](roteiro-apresentacao-seminario3.md)

---

## Preparação Pré-Banca (5 minutos antes de entrar na sala)

1. Confirmar `.env` com `LLM_PRIMARY=gemini`, `GEMINI_API_KEY` ativa (`gemini-3.5-flash-lite`) e, opcionalmente, Ollama local (`qwen2.5:3b`) como backup offline. **Nunca exibir o arquivo `.env` no compartilhamento de tela.**
2. No computador do **Gianlucca**, rodar `npm run dev` e abrir `http://localhost:5173`.
3. Clicar em **"Abrir Sala Inteligente (Janela Externa)"** (`/?view=iot`) e posicionar lado a lado: janela principal à esquerda (~72% da tela) e Sala Inteligente à direita (~28% da tela).
4. Deixar selecionado o **Perfil 1: Limitado**, com o vídeo pausado no início (`00:00` ou `00:58` — *Jogo Normal*) e os slides abertos para iniciar o compartilhamento.

---

## Bloco 1 — Slide 1: Capa — AdaptiveDTV+ AI (`00:00 – 00:35`)

- **Gianlucca:**
  "Olá a todos! Eu sou o Gianlucca, e junto com o Gabriel Lineker vamos apresentar a Prova de Conceito do nosso projeto para a TV 3.0: o **AdaptiveDTV+ AI**."

  "Lá no Seminário 2 a gente trouxe a proposta teórica de usar Inteligência Artificial para adaptar aplicações de TV 3.0 em tempo real conforme o hardware de cada aparelho. Hoje, no Seminário 3, nós vamos mostrar o **protótipo funcionando ao vivo**, integrando vídeo, metadados da partida, capacidades reais da norma ABNT e decisão autônoma por IA — inclusive com uma sala inteligente conectada."

---

## Bloco 2 — Slide 2: Problema & Proposta "Quebra-Cabeça Modular" (`00:35 – 01:30`)

- **Gianlucca:**
  "Relembrando rapidamente o problema que estamos resolvendo: na TV 3.0, a emissora transmite um único sinal e uma única aplicação para milhões de salas completamente diferentes no Brasil."

  "De um lado, temos um **Set-Top Box básico**, o Perfil Limitado, com apenas **38 MB de memória volátil**, zero players extras de vídeo e apenas controle remoto. Do outro lado, temos uma **Smart TV 8K topo de linha**, com **420 MB de memória**, suporte a dois fluxos UHD simultâneos, voz, gestos e atuadores IoT na sala."

  "Se o desenvolvedor tenta cobrir isso com regras rígidas e dezenas de `if/else` fixos no código, ele ou trava o conversor fraco tentando abrir vídeo demais, ou nivela tudo por baixo e desperdiça o potencial da TV avançada."

  "A nossa solução funciona como um **Quebra-Cabeça Modular**: a emissora envia apenas o vídeo e os metadados editoriais da partida; a IA lê as capacidades do receptor em tempo de execução e encaixa, peça por peça, apenas o vídeo, o HUD, a interação multimodal e os efeitos IoT que fazem sentido para aquela cena e cabem naquele aparelho. Passo a palavra para o Gabriel explicar a base normativa dessa PoC."

---

## Bloco 3 — Slide 3: Base Normativa — ABNT NBR 25608:2025 (`01:30 – 02:30`)

- **Gabriel Lineker:**
  "Obrigado, Gianlucca. Para não inventar atributos arbitrários, nós modelamos a descoberta do receptor diretamente em cima da **ABNT NBR 25608:2025**, usando o contrato `GET /tv3/platform-capabilities` na versão `2.0`."

  "Esse WebService exige o cabeçalho obrigatório `Accept-Version: 2.0` — e, caso esse cabeçalho ou token falte, nós inclusive simulamos o retorno normativo de erro **HTTP 404 com código `107`**, exatamente como previsto na norma. Outro ponto importante da especificação é o `displayLayers`, que separa estritamente a camada de vídeo da camada gráfica sobreposta."

  "A partir desse contrato, definimos os três perfis da nossa demonstração:
  - No **Perfil 1 (Limitado)**, temos um Set-Top Box 4K com **38 MB** de RAM, **0 players extras**, sem reconhecimento e sem IoT — e, por ser um receptor externo, ele não informa `physicalScreenSize` nem `videoRefreshRate`.
  - No **Perfil 2 (Médio)**, uma Smart TV 4K com **95 MB** de RAM, **1 player HD extra**, suporte a **voz** (`voiceRecognition`) e tela `1210×680 mm` a `60 Hz`.
  - E no **Perfil 3 (Avançado)**, uma Smart TV 8K com **420 MB** de RAM, **2 players HD e 2 UHD1**, voz e gestos (`voice + handPose`), e efeitos sensoriais de luz e temperatura (`LightType` e `TemperatureType`). Agora o Gianlucca assume para apresentar a arquitetura da aplicação e como a IA opera sobre esses dados."

---

## Bloco 4 — Slide 4: Arquitetura da PoC (`02:30 – 03:30`)

- **Gianlucca:**
  "Obrigado, Gabriel. Aqui no Slide 4, temos a arquitetura completa rodando em processo único no Vite. Tudo se divide em quatro blocos desacoplados:"

  "Primeiro, a **Emissora**, com o vídeo principal real da final da Libertadores 2019 em `1080p`, três clipes dedicados de replay multi-ângulo para os gols e um banco temporal real em `broadcast-metadata.json` com eventos e estatísticas oficiais da partida."

  "Segundo, a **aplicação Ginga-HTML5 em React e TypeScript**, composta pela `CamadaVideo`, pela `CamadaGrafica` sobreposta, pelo módulo de pré-aquecimento *lookahead* e pelo `InspetorTecnico` lateral."

  "Terceiro, o **Middleware Node dentro do Vite**, que expõe o endpoint normativo da ABNT e a rota `POST /api/orchestrate`. Aqui garantimos segurança total: o SDK `@google/genai` roda exclusivamente no servidor Node, sem expor nenhuma chave de API no navegador."

  "E quarto, a **Sala IoT desacoplada** em `/?view=iot`, que funciona como uma janela externa independente recebendo comandos via `BroadcastChannel` com fallback em `storage`."

---

## Bloco 5 — Slide 5: Decisão Autônoma por IA (`03:30 – 04:30`)

- **Gianlucca:**
  "Aqui no Slide 5 está o coração da inteligência do sistema: como garantimos que a IA realmente decide, sem 'cola' pronta no código?"

  "No arquivo de metadados existem dicas editoriais (`editorialSensoryHint`), mas nós **nunca enviamos** esse campo no prompt da LLM. O modelo `gemini-3.5-flash-lite` recebe apenas os dados físicos do hardware ABNT e o contexto bruto da cena — por exemplo, o tipo de evento, placar, momento tático e se há câmera alternativa disponível."

  "A resposta vem sob **Structured Outputs** com JSON Schema estrito (`ORCHESTRATION_PLAN_JSON_SCHEMA`), garantindo um plano tipado com layout de vídeo, nível de HUD, modo multimodal, manchete gerada na hora e parâmetros da sala IoT."

  "Por fim, o servidor passa esse JSON por um **pós-validador físico** (`sanitizarEAplicarLimitesHardware`). Ele não dita o que a IA deve escolher, apenas impede impossibilidades físicas — por exemplo, não deixar abrir um 2º vídeo se o receptor tem `0` players extras, nem acionar lâmpada se não há `LightType`."

---

## Bloco 6 — Slide 6: Resiliência & Sincronia Preditiva (`04:30 – 05:30`)

- **Gianlucca:**
  "Como estamos lidando com uma transmissão ao vivo, dois problemas práticos precisaram ser resolvidos: **disponibilidade da IA** e **latência de rede**."

  "Para disponibilidade, implementamos um **fallback em 3 camadas**: primeiro tentamos o **Gemini Live** (com timeout de 8 segundos e retry rápido em caso de pico `503`); se falhar ou ficar offline, caímos para uma segunda camada com **Ollama local** (`qwen2.5:3b`); e, em último caso, entra um motor determinístico local que responde em cerca de `1 ms` respeitando todas as regras ABNT."

  "E para evitar atrasos na troca de cena ao vivo, criamos um ***lookahead* sequencial em cadeia (`+1 → +2`)**. Quando o vídeo está estável numa cena — como no replay aos `91` segundos — a aplicação já pré-aquece em segundo plano a próxima cena de ataque (`111s`) e, assim que ela fica pronta, já pré-aquece o gol da virada (`119s`). Assim, quando a bola entra no gol, o cache responde em **`0 ms`** e tudo muda na hora. Vamos ver isso acontecendo ao vivo na aplicação!"

---

## Bloco 7 — Demonstração Ao Vivo em Tempo Real (`05:30 – 11:15`)
*(Apoiado nos comparativos dos Slides 7 e 8 — alternar para o navegador com `/` à esquerda e `/?view=iot` à direita)*

### Transição para o Navegador (`05:30 – 05:40`)
- **[Ação na tela — Gianlucca]:** Alternar do PDF/PowerPoint para as duas janelas do navegador lado a lado (`http://localhost:5173` à esquerda e `/?view=iot` à direita).
- **Gianlucca:**
  "Agora estamos com a nossa aplicação rodando ao vivo: à esquerda temos o console do receptor TV 3.0 junto com o Inspetor Técnico ABNT; à direita, em uma janela totalmente separada, está a Sala Inteligente simulando os atuadores IoT."

### Cenário 1 — Perfil 1: Limitado (`38 MB`, Set-Top Box) (`05:40 – 06:30`)
- **[Ação na tela — Gianlucca]:** Confirmar **Perfil 1: Limitado** selecionado e clicar em **`Disparar Momento do Gol (Virada)` (`119s`)** na seção *Atalhos da partida*.
- **Gianlucca:**
  "Vamos começar pelo **Perfil 1 — Limitado**, o nosso Set-Top Box com **38 MB** de RAM, e vou disparar direto o **Momento do Gol da Virada**, em `01:59`."
  "Reparem no que a IA montou instantaneamente: na tela da TV temos **apenas 1 player** rodando liso em modo econômico (`Stream único econômico`), sem abrir segundo vídeo que travaria o aparelho. O HUD é um **Card Tático leve**, e abaixo do vídeo o módulo multimodal fica restrito ao **Controle remoto**."
  "Olhando para a janela da direita, a Sala IoT continua em **Standby** — o selo `Gemini Live` mostra que a IA respondeu ao vivo e respeitou que esse receptor não possui sensores."
- **Gabriel Lineker (apoio rápido):**
  *(Enquanto Gianlucca clica na aba **`Hardware ABNT`** no Inspetor Técnico)*
  "E aqui na aba `Hardware ABNT`, vale notar a conformidade com a norma: em `Tela e refresh`, aparece **`N/A (Receptor externo)`**, porque um Set-Top Box não tem tela embutida para reportar `physicalScreenSize` e `videoRefreshRate`."

### Cenário 2 — Perfil 2: Médio (`95 MB`, Smart TV 4K, `HD=1`) (`06:30 – 07:30`)
- **[Ação na tela — Gianlucca]:** Voltar para a aba **`Decisão IA`** (se desejar) e clicar em **`Perfil 2: Médio`** no Inspetor Técnico, mantendo o mesmo lance do gol (`119s`). Em seguida, clicar em **`Alternar foco`** na barra superior do vídeo (ou em **`Simular Voz: Alternar Foco`** na faixa multimodal abaixo do vídeo).
- **Gianlucca:**
  "Agora, **sem mudar uma linha da aplicação**, vou apenas trocar o perfil do receptor para o **Perfil 2 — Médio**, uma Smart TV 4K com **95 MB** e **1 player HD extra**."
  "No exato mesmo lance do gol, a IA percebe a folga de hardware e já acopla duas peças novas: um **Picture-in-Picture (`PiP HD`)** no canto inferior direito com o replay de ângulo alternativo rodando sincronizado, e o **Placar Tático Expandido**. Abaixo do vídeo, o módulo multimodal desbloqueia o **comando de voz**."
  "Se o telespectador der um comando de voz — aqui clicando em **`Simular Voz: Alternar Foco`** — a câmera do PiP assume o destaque da tela principal e a transmissão principal vai para a janela menor, **sempre mantendo o áudio da narração fixo no sinal principal**, sem nenhum corte brusco. E a Sala IoT à direita segue em **Standby**, já que essa TV ainda não tem módulos sensoriais."

### Cenário 3 — Perfil 3: Avançado (`420 MB`, Smart TV 8K) — Fluxo Completo (`07:30 – 09:45`)
- **[Ação na tela — Gianlucca]:** Clicar em **`Perfil 3: Avançado`**. Em seguida, clicar em **`Ir para Jogo Normal` (`58s`)**; mostrar rapidamente a tela única limpa; depois avançar na barra de tempo (ou clicar próximo de `111s`, *Pressão Final — Lançamento para Gabigol*) e deixar rodar até `119s` (ou clicar em **`Disparar Momento do Gol (Virada)` (`119s`)**).
- **Gianlucca:**
  "Agora vamos para o **Perfil 3 — Avançado**, a Smart TV 8K com **420 MB** de RAM, **2 players UHD**, voz, gestos e atuadores IoT. Primeiro vou pular para **`Jogo Normal` em `58s`**."
  "Olhem que detalhe interessante: mesmo na TV mais potente, em jogo normal a IA mantém **tela única `16:9` limpa** (`single_saving`), economizando decodificadores porque não existe lance alternativo acontecendo."
  "Agora vamos avançar para os **`111s`**, na faixa de **Pressão Final / Ataque** antes do gol. Olhem para a janela da Sala Inteligente à direita: antes mesmo do chute, o LED RGB acende em **vermelho firme (`steady`)** e o ar-condicionado já ajusta para **`cool`** preparando o clima da sala."
  *(Ao chegar em `119s` ou clicar em **`Disparar Momento do Gol (Virada)`**)*
  "E no instante do **Gol da Virada em `119s`**, graças ao *lookahead* em cadeia que já tinha pré-aquecido essa cena, a aplicação escala no mesmo instante:
  - O vídeo vira **`Multiview Split UHD`** lado a lado, com dois fluxos `16:9` sem corte e **3 ângulos reais do gol**;
  - A camada gráfica sobe para o **`HUD Broadcast Completo`** com manchete sintetizada na hora pela IA;
  - Na Sala IoT à direita, o LED entra em **pulso rápido (`flash`)** e o ar-condicionado cai para **modo `boost`**."

- **[Ação na tela — Gianlucca]:** Na barra abaixo do vídeo, clicar em **`Simular Voz: Alternar Ângulo`** (mostrando `1/3 → 2/3 → 3/3`), depois em **`Simular Gesto: Trocar Foco`** e em **`Simular Gesto: Alternar HUD`** (ocultando e exibindo o HUD). Depois, no Inspetor Técnico (aba `Decisão IA`), abrir **`Ver Entrada → JSON Gerado pela IA`**. Por fim, avançar o vídeo para o final (`~02:35`–`02:38`) até abrir a tabela pós-jogo e clicar em **`Ver resumo IA da partida`**.
- **Gianlucca:**
  "Aqui embaixo temos os controles de **Voz e Gestos** ativos ao mesmo tempo: com **`Simular Voz: Alternar Ângulo`**, eu navego pelos **3 ângulos reais** da câmera do gol (`1/3`, `2/3`, `3/3`). Com **`Simular Gesto: Trocar Foco`**, eu inverto as janelas mantendo o áudio no sinal principal — e quando muda a cena, o foco retorna automaticamente. E com **`Simular Gesto: Alternar HUD`**, o usuário pode limpar a tela a qualquer momento."
  "Se abrirmos aqui no Inspetor o detalhe **`Ver Entrada → JSON Gerado pela IA`**, dá para comprovar ao vivo que a **Entrada** não possui `editorialSensoryHint`, e mesmo assim a **Saída** do `gemini_live` decidiu todo o layout, a manchete e os comandos da sala."
  "E avançando para o apito final da partida, a aplicação exibe as **7 estatísticas oficiais reais do jogo** — e, exclusivo aqui do Perfil Avançado, libera o botão **`Ver resumo IA da partida`** com os destaques táticos e notas dos jogadores."

### Cenário 4 — Trade-off Dinâmico de Memória (`420 MB` → `32 MB`) (`09:45 – 10:30`)
- **[Ação na tela — Gianlucca]:** Fechar a tabela pós-jogo (ou clicar no gol `119s` novamente), ainda no **Perfil 3: Avançado**, e arrastar o slider **`Memória volátil`** para **`32 MB`**.
- **Gianlucca:**
  "Agora um teste muito legal de decisão autônoma: imaginem que essa mesma Smart TV 8K abriu outros aplicativos em segundo plano e a RAM livre despencou. Vou arrastar o slider de **`Memória volátil`** de `420 MB` para **`32 MB`**."
  "Olhem o que acontece imediatamente: mesmo tendo players UHD e lâmpadas IoT pareadas, a IA detecta memória crítica, **corta autonomamente o 2º vídeo**, volta para o **Card Tático leve** e coloca a **Sala IoT em Standby** para proteger a estabilidade do receptor."
- **Gabriel Lineker (apoio rápido):**
  "Esse é o ponto que prova que não é uma tabela fixa por nome de perfil: o sistema avalia a telemetria dinâmica a cada requisição e prioriza estabilidade acima de estética quando a memória cai abaixo de `64 MB`."
- **[Ação na tela — Gianlucca]:** Clicar em **`Resetar`** ao lado do slider para restaurar `420 MB`.

### Cenário 5 — Resiliência & Conformidade Normativa (`10:30 – 11:15`)
- **[Ação na tela — Gianlucca]:** No Inspetor Técnico, ligar o switch **`Testar Contingência Local`**, mostrar a resposta instantânea (`~1 ms` e selo `Contingência local`) e desligar o switch. Em seguida, ligar **`Simular Erro ABNT 107`** para exibir o alerta vermelho normativo na tela.
- **Gianlucca:**
  "Por último, mostrando a resiliência da aplicação: se eu ativar **`Testar Contingência Local`**, simulamos uma queda de internet ou da LLM; o motor determinístico local assume em cerca de **`1 ms`**, mantendo o Multiview e o efeito `flash` nos gols sem travar a transmissão."
  "E ativando **`Simular Erro ABNT 107`**, vemos o tratamento do erro `404` com código `107` previsto na própria ABNT NBR 25608 quando falta o cabeçalho de versão da API — a interface exibe o alerta de erro e permite recuperar imediatamente clicando em **`Tentar WebService novamente`**."
- **[Ação na tela — Gianlucca]:** Desligar `Simular Erro ABNT 107`, clicar em **`Tentar WebService novamente`** e voltar para os slides (Slide 9), passando a palavra para o Gabriel.

---

## Bloco 8 — Slide 9: Evidências Reais & Validação (`11:15 – 12:15`)

- **Gabriel Lineker:**
  "Voltando para os slides, aqui no **Slide 9** consolidamos as evidências medidas da PoC."

  "No gráfico à esquerda, temos uma coleta real de referência feita com o **`gemini-3.5-flash-lite`** ao vivo nos cinco cenários principais, todos sem envio de `editorialSensoryHint`: as latências ficaram entre **`1.328 ms` e `2.694 ms`**. E é justamente por conta dessa variação de rede que o *lookahead* sequencial do Gianlucca garante **`0 ms` de espera** na transição das cenas durante o vídeo."

  "Do lado de engenharia e qualidade, temos **27 de 27 testes automatizados aprovados** em 8 suítes usando o `node:test` nativo — cobrindo contrato ABNT, sanitizador físico, orquestrador e sincronia de vídeo e IoT —, além de **0 erros** no TypeScript (`tsc`), no build do Vite e no linter (`oxlint`), e **0 vazamentos de chaves** no código do cliente."

---

## Bloco 9 — Slide 10 (Parte 1): Transparência — O que é Real vs. Simulado (`12:15 – 13:00`)

- **Gabriel Lineker:**
  "Por fim, mantendo total transparência com o enunciado da disciplina, o **Slide 10** separa claramente o que é implementação real do que foi simulado na PoC:"

  "**Implementação Real:** reprodução HTML5 de vídeo `.mp4` em `1080p` com 3 clipes reais multi-ângulo para os gols, banco semântico temporal com 7 estatísticas reais da final de 2019, inferência real ao vivo via Google Gemini com *Structured Outputs* (e backup em Ollama local), contrato HTTP da ABNT NBR 25608 com erro `107`, e comunicação real entre janelas via `BroadcastChannel` e `storage`."

  "**Partes Simuladas / Mockadas:** os três perfis de receptor e o slider de memória rodam em middleware Node simulando o hardware da TV; os vídeos são arquivos `.mp4` pré-cortados; o resumo pós-jogo no Perfil Avançado (`aiMatchReview`) é pré-sintetizado para não gastar uma chamada extra no fim do vídeo; e os comandos de voz, gestos e atuadores IoT são simulados por botões e pela janela externa. Passo ao Gianlucca para o fechamento."

---

## Bloco 10 — Slide 10 (Parte 2): Conclusão, Próximos Passos & Fechamento (`13:00 – 14:00`)

- **Gianlucca:**
  "Para fechar, essa Prova de Conceito valida na prática a ideia que apresentamos lá atrás no Seminário 2: **uma única aplicação Ginga-HTML5, guiada por IA sobre as capacidades reais da plataforma, consegue escalar de um Set-Top Box de 38 MB até uma Smart TV 8K com sala inteligente integrada**, sem multiplicar código e sem sacrificar a estabilidade."

  "Como evolução natural após a PoC, o caminho é substituir os clipes locais por *streaming* adaptativo **DASH/HLS multi-bitrate**, conectar voz e gestos reais com **Web Speech API e MediaPipe**, e trocar a janela virtual da sala por uma ponte **MQTT ou Matter** para controlar lâmpadas e dispositivos físicos de verdade."

  "Muito obrigado pela atenção! Ficamos agora à disposição da banca para dúvidas e perguntas."

---

## Margem de Segurança / Perguntas (`14:00 – 15:00`)

- **Gianlucca (coordena)** & **Gabriel Lineker:** Buffer de 1 minuto para absorver eventuais latências ao vivo da API durante a demonstração ou abrir espaço direto para perguntas do professor/banca.

---

## Resumo do Cronograma de Fala

| Bloco | Conteúdo / Slide / Tela | Apresentador | Tempo Estimado |
| :--- | :--- | :--- | :--- |
| **Bloco 1** | Slide 1 — Capa: AdaptiveDTV+ AI | Gianlucca | `00:00 – 00:35` (`35s`) |
| **Bloco 2** | Slide 2 — Problema & "Quebra-Cabeça Modular" | Gianlucca | `00:35 – 01:30` (`55s`) |
| **Bloco 3** | Slide 3 — Base Normativa: ABNT NBR 25608:2025 | Gabriel Lineker | `01:30 – 02:30` (`60s`) |
| **Bloco 4** | Slide 4 — Arquitetura da PoC (Vite + IoT) | Gianlucca | `02:30 – 03:30` (`60s`) |
| **Bloco 5** | Slide 5 — Decisão Autônoma por IA | Gianlucca | `03:30 – 04:30` (`60s`) |
| **Bloco 6** | Slide 6 — Resiliência & Lookahead (`+1 → +2`) | Gianlucca | `04:30 – 05:30` (`60s`) |
| **Bloco 7** | **Demo Ao Vivo (5 Cenários)** — `/` + `/?view=iot` (Slides 7–8) | Gianlucca *(operação e condução)* + Gabriel *(apoio pontual nos Cenários 1 e 4)* | `05:30 – 11:15` (`5m45s`) |
| **Bloco 8** | Slide 9 — Evidências Reais & Validação | Gabriel Lineker | `11:15 – 12:15` (`60s`) |
| **Bloco 9** | Slide 10 (Parte 1) — Transparência: Real vs. Simulado | Gabriel Lineker | `12:15 – 13:00` (`45s`) |
| **Bloco 10** | Slide 10 (Parte 2) — Conclusão, Evolução & Fechamento | Gianlucca | `13:00 – 14:00` (`60s`) |
| **Margem** | Buffer de Segurança / Perguntas da Banca | Gianlucca & Gabriel Lineker | `14:00 – 15:00` (`1m00s`) |


---

## Banco de Perguntas & Respostas para a Banca (Guia Rápido e Simplificado)

> Coleção de possíveis dúvidas técnicas do professor sobre integrações, escolhas de arquitetura e funcionamento interno da PoC — com respostas diretas, fáceis de falar ao vivo e fiéis ao código implementado.

### 1. Como o front-end React se comunica com a IA e com a API da TV 3.0? A chave do Gemini fica no navegador?
- **Resposta simples:**
  "Não fica no navegador. Tudo sobe com um único comando (`npm run dev`), mas o `vite.config.ts` registra dois plugins que rodam apenas no servidor Node local: um simula a API da TV 3.0 (`GET /tv3/platform-capabilities`) e o outro faz a ponte com a IA (`POST /api/orchestrate`). O React só chama essas rotas locais; o SDK `@google/genai` e a `GEMINI_API_KEY` (carregada sem o prefixo `VITE_`) ficam 100% protegidos no servidor Node."

### 2. Como vocês garantem que a IA está decidindo de verdade e não lendo valores prontos do JSON?
- **Resposta simples:**
  "No arquivo `broadcast-metadata.json` existe um campo `editorialSensoryHint` (usado só no modo de contingência offline), mas quando montamos o prompt do Gemini (`montarPromptOrquestracao`), nós **não enviamos esse campo**. A IA recebe apenas o hardware do receptor e os dados brutos da cena (tipo do evento, placar, resumo tático e se há 2ª câmera). Ela devolve um JSON estruturado (`ORCHESTRATION_PLAN_JSON_SCHEMA`) decidindo sozinha o layout, a manchete, a cor e padrão da luz e a temperatura. Depois, o servidor só passa um filtro físico (`sanitizarEAplicarLimitesHardware`) para impedir impossibilidades, como abrir 2º vídeo sem player disponível."

### 3. Uma chamada de IA na nuvem demora alguns segundos. Como o vídeo não atrasa quando chega a hora do gol?
- **Resposta simples:**
  "Usamos três estratégias no hook `useAdaptiveBroadcast`:
  1. **Orquestração por cena, não por frame:** a IA só é chamada quando muda a cena (`activeSceneId`) ou o perfil/memória.
  2. ***Lookahead* sequencial (`+1 → +2`) e cache:** assim que a cena atual estabiliza, a aplicação já pré-busca em segundo plano o plano da próxima cena (`+1`) e depois o da seguinte (`+2`), além de pré-aquecer no *hover* dos botões de atalho.
  3. **Deduplicação:** se uma cena já está sendo buscada, não disparamos outra requisição igual. Então, quando o gol acontece, a resposta já está pronta no cache em **`0 ms`**."

### 4. Como funciona a integração entre a tela da TV e a janela separada da Sala Inteligente (`/?view=iot`)?
- **Resposta simples:**
  "Como as duas janelas rodam na mesma origem no navegador, o `App.tsx` checa se a URL tem `?view=iot` para renderizar a `JanelaSalaInteligente` de forma independente. A comunicação acontece em tempo real via **`BroadcastChannel('tv3-sensory-bus')`** (no `sensoryBusService.ts`), e também gravamos o último estado no `localStorage` escutando o evento `storage`. Isso traz duas vantagens: funciona sem precisar subir um servidor WebSocket/MQTT extra na PoC, e se a janela IoT for aberta depois do vídeo já ter começado, ela já lê o último comando salvo na hora."

### 5. Como os dois players de vídeo ficam sincronizados sem travar, e por que o áudio nunca corta ao trocar o foco?
- **Resposta simples:**
  "Na `CamadaVideo`, existem dois elementos `<video>`: o principal e o secundário. O segundo vídeo fica **sempre com `muted = true`**, então quando clicamos em *Alternar foco*, apenas invertemos qual janela fica em destaque visual na tela, mantendo o áudio da narração fixo no sinal principal. Nos 3 lances de gol, o 2º player roda clipes `.mp4` dedicados de replay (`replay-gol*.mp4`) pré-aquecidos no cache do navegador, e os **3 ângulos** são pontos de início diferentes dentro desse clipe (`secondaryAngles`). Quando uma cena reaproveita o próprio vídeo principal, o `videoSyncService.ts` ajusta suavemente a velocidade (`rate_nudge` entre `0.94x` e `1.06x`) e evita *seeks* frequentes (cooldown de `1,5s`) para não engasgar."

### 6. A IA gera código de interface (HTML/React) do zero na hora ou escolhe componentes prontos?
- **Resposta simples:**
  "Ela escolhe e configura **peças prontas** — exatamente o modelo de 'quebra-cabeça modular' que definimos para a PoC. Os componentes visuais (`CamadaVideo`, `CamadaGrafica`, faixa multimodal e `PostMatchStatsOverlay`) já estão validados no React, e a IA decide via JSON *quais* encaixar (`single_saving`, `pip_hd` ou `multiview_uhd`; card leve ou HUD completo; controle, voz ou voz+gestos; e comandos IoT), além de criar os textos da manchete e da nota tática. Isso garante que o layout nunca quebre e respeite a intenção da emissora."

### 7. O que foi seguido exatamente da norma ABNT NBR 25608:2025 e por que o erro `107` aparece na demo?
- **Resposta simples:**
  "Modelamos a API `GET /tv3/platform-capabilities` no `tv3MockPlugin.ts` com os mesmos campos e tipos da especificação v2.0 (`receiverProfile`, `availableVolatileMemory`, `availableHDVideoPlayers`, `availableUHD1VideoPlayers`, `recognitionModules`, `sensoryEffectTypes` e `displayLayers` separando camada de vídeo e camada gráfica). No Set-Top Box (`limited`), omitimos `physicalScreenSize` e `videoRefreshRate` porque receptores externos não têm tela embutida. E exigimos o cabeçalho `Accept-Version: 2.0`: quando ele falta (ou simulamos a falha), o servidor retorna **`HTTP 404` com `code: 107`**, exatamente como manda a norma."

### 8. O que acontece se a internet cair ou a API do Gemini der erro durante a apresentação?
- **Resposta simples:**
  "Temos **3 camadas de resiliência** no `orchestratorMiddleware.ts`: primeiro o **Gemini Live** (timeout de `8s` e 1 retry rápido de `600 ms` se der pico `503`); se falhar, cai para um modelo local no **Ollama** (`qwen2.5:3b`, que o próprio plugin tenta iniciar em segundo plano); e se não houver Ollama, entra a camada determinística local (`montarPlanoDeterministico`), que responde em cerca de **`1 ms`** aplicando todas as regras da ABNT."

### 9. Por que vocês escolheram o limiar de `64 MB` no slider de memória e o que muda na tela?
- **Resposta simples:**
  "Definimos `64 MB` como limite de **memória crítica** para representar um receptor pressionado por memória baixa em tempo de execução. Mesmo que o receptor seja uma Smart TV 8K com players UHD e lâmpadas IoT, se a memória cair abaixo de `64 MB` (como mostramos arrastando para `32 MB`), tanto o prompt da IA quanto o fallback priorizam a estabilidade: desligam o 2º vídeo (`single_saving`), reduzem a interface para `compact_card` e colocam a Sala IoT em `SENSORY_STANDBY`."

### 10. Como os comandos de Voz/Gestos e o Resumo Pós-Jogo funcionam por dentro?
- **Resposta simples:**
  "Seguindo o corte de escopo da PoC, voz e gestos são **simulados por botões** abaixo do vídeo que só aparecem se a IA habilitar `voice` ou `voice_and_gesture` com base nas capacidades do perfil — mas eles executam ações reais no player (`Alternar foco`, `Alternar ângulo`, `Ir ao gol` e `Ocultar/Exibir HUD`). Já no fim do vídeo, a tabela exibe as **7 estatísticas reais oficiais** da final de 2019 (4 no modo compacto), e o botão **`Ver resumo IA da partida`** (liberado só no Perfil Avançado com RAM ≥ 64 MB) mostra um resumo pré-sintetizado (`aiMatchReview`) guardado no JSON para não depender de uma nova chamada de API no encerramento."

### 11. O que seria necessário para levar essa PoC para um televisor TV 3.0 e casa inteligente reais?
- **Resposta simples:**
  "Como os módulos já são desacoplados por contratos JSON, a evolução é direta sem reescrever a lógica da IA:
  - **Descoberta de hardware:** trocar o `tv3MockPlugin` pelo WebService nativo real do receptor Ginga/TV 3.0;
  - **Vídeo:** trocar os `.mp4` locais por *streaming* adaptativo **DASH/HLS multi-bitrate**;
  - **Multimodal:** conectar os comandos à **Web Speech API** (voz) e **MediaPipe** (gestos por câmera) ou às APIs nativas da TV;
  - **IoT:** trocar o `BroadcastChannel` por uma ponte **MQTT ou Matter** enviando o mesmo payload de cor, padrão e temperatura para lâmpadas e dispositivos reais."
