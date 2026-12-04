import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve("src"),
      "server-only": resolve("node_modules/next/dist/compiled/server-only/empty.js"),
    },
  },
  test: {
    environment: "happy-dom",
    include: ["src/test/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    pool: "threads",
    maxWorkers: 2,
  },
});
