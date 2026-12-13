import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { pluginOrquestradorIA } from './src/server/orchestratorMiddleware.ts'
import { tv3MockPlugin } from './src/server/tv3MockPlugin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Carrega variáveis sem prefixo VITE_ exclusivamente no processo Node do servidor Vite
  const serverEnv = loadEnv(mode, process.cwd(), '')

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [
      react(),
      tailwindcss(),
      tv3MockPlugin(),
      pluginOrquestradorIA({
        llmPrimary: serverEnv.LLM_PRIMARY === 'alt' ? 'alt' : 'gemini',
        geminiApiKey: serverEnv.GEMINI_API_KEY,
        geminiModel: serverEnv.GEMINI_MODEL,
        altLlmApiKey: serverEnv.ALT_LLM_API_KEY,
        altLlmBaseUrl: serverEnv.ALT_LLM_BASE_URL,
        altLlmModel: serverEnv.ALT_LLM_MODEL,
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  }
})
