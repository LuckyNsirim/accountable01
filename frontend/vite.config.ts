import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  optimizeDeps: { entries: ["index.html"] },
  server: {
    host: "127.0.0.1",
    // Keep the workspace's data directory outside the UI server's file roots.
    fs: { allow: [".", "../node_modules"] },
    cors: false,
    strictPort: true,
    port: Number(process.env.UI_PORT || 5173),
    proxy: {
      "/api": {
        target: "http://127.0.0.1:" + (process.env.API_PORT || 8000),
        changeOrigin: false,
      },
    },
  },
  test: {
    environment: "jsdom",
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 80 },
    },
  },
});
