import {
  defineConfig,
  devices,
} from "@playwright/test";

const PORT = 3100;
const BASE_URL =
  `http://127.0.0.1:${PORT}`;

const CHAT_PATH =
  "/tools/lead-score-runner";

const READY_URL =
  `${BASE_URL}${CHAT_PATH}`;

export default defineConfig({
  testDir: "./e2e",

  globalTimeout:
    process.env.CI
      ? 10 * 60 * 1000
      : undefined,

  fullyParallel: false,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  reporter: process.env.CI
    ? [
        ["line"],
        [
          "html",
          {
            open: "never",
          },
        ],
      ]
    : "list",

  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: {
    command:
      `npm run dev -- --hostname 127.0.0.1 --port ${PORT}`,

    url: READY_URL,

    reuseExistingServer:
      !process.env.CI,

    timeout: 120_000,

    stdout: "pipe",
    stderr: "pipe",
  },
});