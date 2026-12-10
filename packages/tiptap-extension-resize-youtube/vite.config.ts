/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'
import path from 'path'

export default defineConfig({
  plugins: [dts({ include: ['src'], exclude: ['src/**/*.test.ts'] })],
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      // ESM for bundlers and modern Node; a real CommonJS file for require()
      // (the package is "type": "module", so CommonJS must use the .cjs extension).
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.es.js' : 'index.cjs')
    },
    rollupOptions: {
      // Peer dependencies: use the app's copies instead of bundling a second TipTap.
      external: [/^@tiptap\//],
      output: { exports: 'named' }
    },
    sourcemap: true,
    emptyOutDir: true
  },
  test: {
    environment: 'happy-dom'
  }
})
