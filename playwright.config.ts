import { defineConfig } from "@playwright/test";
if (!process.env.CRM_TEST_DIR) throw Error("Use npm test for isolated storage");
const baseURL = "http://127.0.0.1:" + process.env.UI_PORT;
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  reporter: process.env.CI ? [["dot"], ["html", { open: "never" }]] : undefined,
  use: { actionTimeout: 5000, baseURL, channel: "chrome" },
  outputDir: process.env.CRM_TEST_DIR + "/results",
});
