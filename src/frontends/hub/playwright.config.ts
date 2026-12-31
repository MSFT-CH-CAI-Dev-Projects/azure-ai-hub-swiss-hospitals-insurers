import { defineConfig } from "@playwright/test";

const port = Number(process.env.HUB_TEST_PORT ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid HUB_TEST_PORT");
}
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "**/*.pw.ts",
  outputDir: "./node_modules/.playwright-results",
  use: { baseURL, reducedMotion: "reduce" },
  webServer: {
    command: `vite --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
  },
});
