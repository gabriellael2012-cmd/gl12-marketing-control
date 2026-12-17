import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5174,
      // Em desenvolvimento, /api vai para o servidor do CRM Universal (apps/crm-universal-api).
      proxy: { '/api': { target: env.CRM_API_PROXY_TARGET || 'http://127.0.0.1:3002', changeOrigin: true } },
    },
    preview: { port: 4174 },
  }
})
