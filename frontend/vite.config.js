import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Output to dist folder (will be copied to Laravel's public folder)
    outDir: 'dist',
    // Generate assets in assets folder
    assetsDir: 'assets',
    // Ensure clean build
    emptyOutDir: true,
  },
  // Base path for production (relative for same-origin deployment)
  base: '/',
})
