import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  optimizeDeps: { entries: ["index.html"] },
  server: {
    host: "127.0.0.1",
    strictPort: true,
    port: Number(process.env.UI_PORT || 5173),
    proxy: { "/api": "http://127.0.0.1:" + (process.env.API_PORT || 8000) },
  },
  test: { environment: "jsdom" },
});
