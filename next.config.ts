import type { NextConfig } from "next";

// The Cloudflare build (npm run cf:deploy sets CF_BUILD=1) hangs on pages with cacheComponents on,
// so it is turned off there. The app does not use "use cache", so nothing else changes.
const onCloudflare = process.env.CF_BUILD === "1";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: !onCloudflare,
  partialPrefetching: !onCloudflare,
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
