import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "foundation.spec.ts",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000",
    headless: true,
  },
  reporter: "list",
});
