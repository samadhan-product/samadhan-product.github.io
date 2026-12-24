import { defineConfig, devices } from "@playwright/test";

// Run `npm run build` first: the server overlays frontend/build on the repo's static sections.
export default defineConfig({
  testDir: "e2e",
  timeout: 30000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173", channel: process.env.PW_CHANNEL ?? "chrome" },
  webServer: { command: "node e2e/serve.mjs", url: "http://localhost:4173/blog/", reuseExistingServer: true },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } }, testMatch: /mobile/ },
  ],
});
