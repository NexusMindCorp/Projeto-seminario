# Guia Rápido de Setup e Execução — AdaptiveDTV+ AI (Fase 2+)

Este guia orienta a atualização do ambiente local para executar a PoC completa com **Gemini Live**, **Ollama local (backup opcional)** e **Contingência Local**.

---

## 1. Atualizar o repositório e instalar dependências
```bash
git pull origin main
npm install
```
*(Instala `@google/genai` e demais dependências da stack React 19 + Vite 8 + TypeScript 7 + Tailwind v4.)*

---

## 2. Configurar o arquivo `.env` na raiz
Crie (ou atualize) o arquivo `.env` na raiz do projeto com base em [`.env.example`](../../.env.example). O `.env` já está protegido no `.gitignore`.

```env
LLM_PRIMARY=gemini
GEMINI_API_KEY=coloque_sua_chave_do_google_ai_studio_aqui
GEMINI_MODEL=gemini-3.5-flash-lite

ALT_LLM_API_KEY=ollama
ALT_LLM_BASE_URL=http://localhost:11434/v1
ALT_LLM_MODEL=qwen2.5:3b
```

> **Dica:** Gere a chave do Gemini em um projeto ativo no Google AI Studio (`aistudio.google.com/apikey`). Sem chave configurada, a aplicação continua operando via Camada 2 (Ollama) ou Camada 3 (Contingência Local).

---

## 3. Instalar o Ollama Local (Opcional — Backup Offline)
O Ollama **não é obrigatório**, mas atua como Camada 2 de backup automático caso o Gemini retorne `503 UNAVAILABLE` ou a internet oscile na apresentação:

- **Windows (PowerShell):**
  ```powershell
  winget install -e --id Ollama.Ollama
  ollama pull qwen2.5:3b
  ```
- **Linux / macOS:** instale em `ollama.com/download` e execute `ollama pull qwen2.5:3b`.

> **Inicialização automática:** ao rodar `npm run dev`, o plugin Vite (`garantirOllamaLocalAtivo` em `src/server/orchestratorMiddleware.ts`) detecta automaticamente se o Ollama está instalado e sobe `ollama serve` em segundo plano. Em máquinas sem Ollama instalado, o servidor apenas registra um aviso e segue normalmente com Gemini + Contingência Local.

---

## 4. Executar e Validar a PoC
```bash
npm run dev
```

### Checklist rápido de verificação na interface
1. Abra `http://localhost:5173` e clique em **"Abrir Sala Inteligente (Janela Externa)"** (`/?view=iot`) posicionando as duas janelas lado a lado.
2. Alterne entre os **3 perfis normativos** (`Limitado` → `Médio` → `Avançado`) e use os atalhos de cena (ex.: *Disparar Momento do Gol*).
3. Teste **Alternar Foco** (tanto no `PiP HD` do Perfil 2 quanto no `Multiview UHD` do Perfil 3).
4. Reduza o slider **Memória Volátil Disponível** abaixo de `64 MB` no Perfil 3 e confirme o corte de recursos (vídeo para `single_saving`, HUD para `compact_card` e Sala Inteligente em `SENSORY_STANDBY` com selo da fonte de decisão).
5. Abra **"Ver Entrada → JSON Gerado pela IA"** para inspecionar o payload enviado (`editorialSensoryHintSentToLlm: false`) e o `OrchestrationPlan` retornado.

### Validação técnica (build, lint e testes)
```bash
npm run build && npm run lint
node --test tests/*.test.ts
```
*(Esperado: `0` erros no build/lint e **18/18 testes aprovados**.)*
