import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

/** Specs that draw the real keyboard. The others switch 3D off. */
const WEBGL_SPECS = /(keyboard|smoke)\.spec\.ts/;
/** Specs for the build with a Resend key, in playwright.send.config.ts. */
const SEND_SPECS = /\.send\.spec\.ts/;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: [WEBGL_SPECS, SEND_SPECS],
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      testIgnore: [WEBGL_SPECS, SEND_SPECS],
      use: { ...devices["Pixel 7"] },
    },
    {
      // Without a GPU one keyboard keeps every core busy: small window, one
      // test at a time, and only after the other projects are done.
      name: "webgl",
      testMatch: WEBGL_SPECS,
      workers: 1,
      dependencies: ["chromium", "mobile-chromium"],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 640, height: 400 },
      },
    },
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 240_000,
  },
});
