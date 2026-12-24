import { defineConfig, devices } from "@playwright/test";

/**
 * The build with a Resend key: `npm run test:e2e:send`. Sending goes to
 * `e2e/fakeResend.mjs`, never to the real service. Its own port, so it never
 * reuses a server built without the key. Both builds write `.next`: do not run
 * this and `npm run test:e2e` at the same time.
 */
const PORT = 3001;
const FAKE_PORT = 3002;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  testMatch: /\.send\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    // The section is a keyboard stage; 3D is off (ADR-024).
    launchOptions: { args: ["--disable-3d-apis"] },
  },
  projects: [
    { name: "chromium-send", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-send", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node e2e/fakeResend.mjs",
      url: `http://localhost:${FAKE_PORT}/emails`,
      reuseExistingServer: !isCI,
      env: { FAKE_RESEND_PORT: String(FAKE_PORT), FAKE_RESEND_KEY: "test-key" },
    },
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: baseURL,
      reuseExistingServer: !isCI,
      timeout: 240_000,
      env: {
        RESEND_API_KEY: "test-key",
        CONTACT_FROM: "Website <form@example.com>",
        CONTACT_TO: "owner@example.com",
        RESEND_API_URL: `http://localhost:${FAKE_PORT}/emails`,
      },
    },
  ],
});
