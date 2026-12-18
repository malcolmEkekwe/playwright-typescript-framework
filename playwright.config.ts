import { defineConfig, devices } from "@playwright/test";
const port = Number(process.env.PORT ?? 4173);
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:" + port;
const systemChromium = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const reportDir = process.env.REPORT_DIR ?? "test-results";
export default defineConfig({
  testDir: "./tests",
  outputDir: reportDir + "/artifacts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [
    ["list"],
    [
      "html",
      {
        open: "never",
        outputFolder: process.env.REPORT_DIR
          ? reportDir + "/html"
          : "playwright-report",
      },
    ],
    ["json", { outputFile: reportDir + "/results.json" }],
    ["junit", { outputFile: reportDir + "/junit.xml" }],
  ],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "api", testMatch: "**/api/*.spec.ts" },
    {
      name: "chromium",
      testMatch: "**/ui/*.spec.ts",
      use: {
        ...devices["Desktop Chrome"],
        ...(systemChromium
          ? { launchOptions: { executablePath: systemChromium } }
          : {}),
      },
    },
    {
      name: "firefox",
      testMatch: "**/ui/*.spec.ts",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      testMatch: "**/ui/*.spec.ts",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "mobile",
      testMatch: "**/ui/mobile.spec.ts",
      use: {
        ...devices["Pixel 7"],
        ...(systemChromium
          ? { launchOptions: { executablePath: systemChromium } }
          : {}),
      },
    },
  ],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: "npm start",
          url: baseURL + "/health",
          timeout: 20_000,
          reuseExistingServer: false,
          env: { PORT: String(port) },
        },
      }),
});
