import { defineConfig, devices } from "@playwright/test";

// Variables de Supabase DEV/TEST y credenciales del usuario de prueba (archivos ignorados por git).
// Solo las lee el proceso de las pruebas; las que crean usuarios temporales usan la clave secreta.
for (const file of [".env.local", ".env.test.local"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // Sin archivo: las pruebas que lo necesitan avisarán.
  }
}

/**
 * Pruebas E2E (Fase 5). Usan cámara y micrófono simulados en Chromium.
 * Requieren un .env.local apuntando al proyecto Supabase DEV/TEST (D-13).
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    locale: "es-PE",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // E2E_CHANNEL=chrome usa el Chrome instalado en lugar del de Playwright.
        channel: process.env.E2E_CHANNEL || undefined,
        permissions: ["camera", "microphone"],
        launchOptions: {
          args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
        },
      },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
