import { defineConfig, defaultClientConditions } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    // Resolve workspace packages to their TypeScript source, so the library
    // does not need to be built first and edits reload instantly.
    conditions: ['source', ...defaultClientConditions]
  }
})
