import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static SPA — deploys to Vercel with the Vite preset (output: dist).
export default defineConfig({
  plugins: [react()],
})
