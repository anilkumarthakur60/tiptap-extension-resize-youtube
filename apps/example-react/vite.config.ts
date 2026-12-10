import { defineConfig, defaultClientConditions } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The demo bundles React + TipTap; the extension itself is ~6 KB gzipped.
  build: { chunkSizeWarningLimit: 800 },
  resolve: {
    // Resolve workspace packages to their TypeScript source, so the library
    // does not need to be built first and edits reload instantly.
    conditions: ['source', ...defaultClientConditions]
  }
})
