import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/feedig/',
  build: { outDir: 'docs' },
  server: { port: 3456 }
})
