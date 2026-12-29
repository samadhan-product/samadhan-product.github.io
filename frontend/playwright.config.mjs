import { defineConfig, devices } from "@playwright/test";

// Local: run `npm run build` first; the server overlays frontend/build on the repo's static sections.
// Deployed: BASE_URL=https://samadhanmishra-com.vercel.app npm run test:e2e
const remote = process.env.BASE_URL;
export default defineConfig({
  testDir: "e2e",
  timeout: 30000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: remote || "http://localhost:4173", channel: process.env.PW_CHANNEL ?? "chrome" },
  webServer: remote ? undefined : { command: "node e2e/serve.mjs", url: "http://localhost:4173/blog/", reuseExistingServer: true },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } }, testMatch: /mobile/ },
  ],
});
