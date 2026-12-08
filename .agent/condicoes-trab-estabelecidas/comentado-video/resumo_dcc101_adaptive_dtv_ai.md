# Resumo — Discussão do Trabalho **Adaptive DTV+ AI** (DCC101)

- **Arquivo de origem:** `public/[DCC101] Aula Presencial - 2026_12_04 15_57 GMT-03_00 - Recording.mp4`
- **Trecho analisado:** `55:38` a `01:07:47` (12 min 09 s)
- **Integrantes:** Gianlucca e Gabriel
- **Transcrição completa:** [`transcricoes/dcc101_55m38s_1h07m47s.txt`](../transcricoes/dcc101_55m38s_1h07m47s.txt) (e [`transcricoes/dcc101_55m38s_1h07m47s.json`](../transcricoes/dcc101_55m38s_1h07m47s.json))

---

## 1. Problema e Proposta Central
- **Problema:** Na TV Digital (DTV+), há um conjunto muito heterogêneo de receptores (desde aparelhos básicos/limitados até dispositivos com alta capacidade e recursos avançados). Criar uma única aplicação monolítica com regras rígidas para cobrir todos os casos aumenta a complexidade e degrada o desempenho nos dispositivos mais fracos.
- **Solução proposta (*Orquestração de aplicações por IA*):** Conhecendo as capacidades do receptor e o conteúdo transmitido, a IA monta dinamicamente o layout e entrega apenas os recursos compatíveis com aquele aparelho.
- **Benefícios:**
  - Melhor experiência para o usuário (aplicação adequada ao seu hardware).
  - Menor esforço para a emissora no desenvolvimento de múltiplas variantes de aplicativos.

---

## 2. As 3 Frentes de Recursos Consideradas
1. **Vídeo:** Adaptação para a melhor resolução possível de acordo com o receptor, podendo chegar a múltiplos fluxos de vídeo (*multiview* / diferentes tomadas de câmera).
2. **Interação Multimodal:** Adaptação da forma de interação disponível no receptor — controle remoto, comando de voz ou gestos.
3. **Efeitos Sensoriais (IoT / Atuadores):** Efeitos sintéticos (ex.: iluminação inteligente, temperatura/ar-condicionado) gerados a partir da análise do conteúdo, sem necessidade de programação prévia manual pela emissora.

---

## 3. Arquitetura de Geração da Aplicação (Alinhamento com o Professor)
- **Dúvida levantada pelo professor (`59:06 - 59:51`):** A aplicação seria gerada 100% do zero por IA a partir de um prompt, ou seguiria uma lógica modular ("quebra-cabeça" / templates por caso de uso)?
- **Definição da dupla (`59:51 - 01:00:42`):**
  - Segue a **lógica de quebra-cabeça (modular/baseada em templates)**, não geração irrestrita do zero.
  - A emissora envia um **banco de metadados** (preservando a **intenção original da emissora**).
  - A IA interpreta esses metadados e, com base no hardware do receptor, escolhe entre layouts/módulos mais avançados ou em modo econômico, podendo evoluir para configurações mais personalizadas.
- **Validação do professor (`01:00:42 - 01:01:25`):** Aprovou a abordagem por garantir que a aplicação não divirja da intenção da emissora.

---

## 4. Limitações e Cortes de Escopo para a Prova de Conceito (PoC)
O professor alertou que implementar as 3 frentes completas ponta a ponta é complexo demais para o escopo da disciplina (`01:01:26 - 01:03:57`), definindo as seguintes diretrizes e limitações:

1. **Foco de implementação real em 1 frente:**
   - Escolher **uma das frentes** para implementar de forma completa — o professor sugeriu **vídeo** por ser a mais viável para demonstrar na PoC.
2. **Simulação das demais frentes (sem integração física real):**
   - **Não** é necessário integrar hardware físico real (casa inteligente, lâmpadas físicas, ar-condicionado real, reconhecimento real de voz/gestos ponta a ponta).
   - Para **interação multimodal** e **efeitos sensoriais**, a aplicação deve apenas **demonstrar que a IA encaixou o módulo correspondente** quando o perfil do receptor possui aquele recurso, sinalizando/enviando a mensagem de comando (ex.: *"mandando comando para iluminação inteligente"*, *"setar temperatura para X graus"*, *"aceitando comando de voz"*).
3. **Desacoplamento obrigatório na demonstração (`01:04:05 - 01:06:32`):**
   - Os dispositivos externos simulados (ex.: lâmpada inteligente, ar-condicionado) devem ficar **separados do serviço do receptor** (por exemplo, uma janela/aplicativo à parte que recebe a mensagem enviada pelo receptor e muda de cor ou exibe o estado), em vez de tudo embutido no mesmo componente, para evidenciar que são atuadores fora do receptor.
4. **Foco da avaliação (`01:07:07 - 01:07:47`):**
   - O interesse principal não é o efeito sensorial em si, mas **ver a mesma aplicação se adaptando dinamicamente via IA** conforme o perfil do receptor.

---

## 5. Características Técnicas Definidas para o Protótipo
- **Stack planejada pela dupla (`01:05:03 - 01:05:50`):** **TypeScript + React**, utilizando componentes/elementos visuais simples (ex.: animação de cor / toggle de lâmpada acionado em momentos específicos do vídeo) para simular os atuadores.
- **Perfis de Receptor para Demonstração (`01:06:32 - 01:07:07`):**
  - O professor recomendou demonstrar **3 perfis** de receptor:
    1. **Limitado**
    2. **Médio**
    3. **Avançado**
  - A mesma aplicação/conteúdo deve ser carregada nesses 3 perfis para mostrar a adaptação do conjunto de módulos e layout pela IA em cada caso.
