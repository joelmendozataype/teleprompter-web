import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      // RNF-MAN-03: cobertura de la lógica de dominio
      include: [
        "src/lib/**/*.ts",
        "src/features/**/schemas.ts",
        "src/features/teleprompter/**/*.ts",
        "src/features/recording/**/*.ts",
        "src/features/scripts/txt-importer.ts",
      ],
      exclude: ["src/lib/supabase/**", "**/use-*.ts", "**/actions.ts", "**/repository.ts"],
    },
  },
});
