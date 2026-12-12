import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import { fileURLToPath } from "node:url";

// Pruebas de RLS contra Supabase DEV/TEST (requieren .env.local). No se ejecutan en CI.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/rls/**/*.test.ts"],
    env: loadEnv("development", process.cwd(), ""),
    fileParallelism: false,
    testTimeout: 30_000,
  },
});
