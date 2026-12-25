import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md in this repo is written by hand, so Next.js should not edit it.
  agentRules: false,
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
