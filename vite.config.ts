import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    assetsInlineLimit: 0, // CSP hanya mengizinkan huruf dari berkas sendiri, bukan data:
    chunkSizeWarningLimit: 800, // film (three.js dan Theatre.js) dimuat terpisah dari halaman
  },
})
