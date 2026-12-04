import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.ACADEMY_E2E_BUILD === "1" && {
    distDir: ".next-e2e",
    typescript: { tsconfigPath: "e2e/tsconfig.json" },
  }),
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
