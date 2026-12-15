import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En développement, /api est relayé vers Mediatheques.Api.
// Le build sort dans le wwwroot de l'Api : un seul déploiement (slide 39).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: {
    proxy: { '/api': 'http://localhost:5080' },
  },
  build: {
    outDir: '../Mediatheques.Api/wwwroot',
    emptyOutDir: true,
  },
})
