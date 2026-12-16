import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { normalizeApiUrl } from './src/services/apiUrl.js'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    const { VITE_API_URL } = loadEnv(mode, process.cwd())
    normalizeApiUrl(VITE_API_URL?.trim(), !process.env.VERCEL)
  }
  return { plugins: [react(), tailwindcss()] }
})
