import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import path from "path";
export default defineConfig({
  plugins: [dts({ include: ["src"] })],
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      name: "@anilkumarthakur/tiptap-extension-resize-youtube",
      fileName: (format) => `index.${format}.js`,
    },
    sourcemap: false,
    emptyOutDir: true,
    cssCodeSplit: true,
  },
});
