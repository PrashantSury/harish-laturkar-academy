import { defineConfig } from "@playwright/test";

const url = "http://localhost:3125";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: url, browserName: "chromium", trace: "retain-on-failure" },
  workers: 2,
  webServer: {
    command: "npm run build && npm run start -- --port 3125",
    url,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      ACADEMY_E2E_BUILD: "1",
      NODE_OPTIONS: "--require=./e2e/mock-services.cjs",
      NEXT_PUBLIC_SUPABASE_URL: "https://supabase.example.test",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_test_only",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "917666632210",
      YOUTUBE_API_KEY: "test-only-youtube-key",
      SITE_URL: "https://academy.example.test",
      VERCEL_ENV: "production",
    },
  },
});
