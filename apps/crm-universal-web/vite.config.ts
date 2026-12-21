import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

const core = (f: string) => fileURLToPath(new URL(`../../packages/crm-core/src/web/${f}`, import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    // Edição sem servidor: o núcleo do CRM roda no navegador. Peças de servidor trocadas por substitutos do navegador.
    resolve: {
      alias: [
        { find: /^firebase-admin\/firestore$/, replacement: core('admin-firestore.ts') },
        { find: /^node:crypto$/, replacement: core('node-crypto.ts') },
        { find: /^csv-parse\/sync$/, replacement: 'csv-parse/browser/esm/sync' },
      ],
    },
    server: {
      port: 5174,
      // Em desenvolvimento, /api vai para o servidor do CRM Universal (apps/crm-universal-api).
      proxy: { '/api': { target: env.CRM_API_PROXY_TARGET || 'http://127.0.0.1:3002', changeOrigin: true } },
    },
    preview: { port: 4174 },
  }
})
