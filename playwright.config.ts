import { defineConfig, devices } from "@playwright/test";
import { BASE_PATH } from "./src/lib/basePath";

// Tests the built static site (out/), exactly what GitHub Pages serves. Run `pnpm build` first.
// Like Pages, out/ is served under BASE_PATH with its 404.html at the root (scripts/serve-e2e.mjs).
// Test paths are relative ("./work/x/") so they resolve under the base path.
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts", // not *.spec/test, so vitest never picks these up
  forbidOnly: !!process.env.CI,
  use: { baseURL: `http://localhost:4173${BASE_PATH}/` },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    // pnpm e2e refreshes .e2e-site first, so even a reused server serves the latest build.
    command: "pnpm exec serve .e2e-site -l 4173",
    url: `http://localhost:4173${BASE_PATH}/`,
    reuseExistingServer: !process.env.CI,
  },
});
