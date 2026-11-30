import { defineConfig, devices } from "@playwright/test";

// Tests the built static site (out/), exactly what GitHub Pages serves. Run `pnpm build` first.
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts", // not *.spec/test, so vitest never picks these up
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:4173" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    command: "pnpm exec serve out -l 4173",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
});
