import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    // Developer Lab API (`npm run lab:server`) and Panel API (`npm run panel:server`) alongside `npm run dev`
    proxy: {
      "/api/lab": { target: "http://127.0.0.1:8787", changeOrigin: false },
      "/api/panel": { target: "http://127.0.0.1:8788", changeOrigin: false },
    },
  },
  preview: {
    proxy: {
      "/api/lab": { target: "http://127.0.0.1:8787", changeOrigin: false },
      "/api/panel": { target: "http://127.0.0.1:8788", changeOrigin: false },
    },
  },
  worker: {
    format: "es",
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
