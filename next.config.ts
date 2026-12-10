import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // The round "N" developer button (dev mode only) sat on top of the mobile menu button.
  devIndicators: false,
  // Test mode only: let a phone open the dev server through home Wi-Fi (http://192.168.1.7:3000)
  // or an ngrok tunnel. Without this, Next.js blocks the page scripts and nothing can be tapped.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.ngrok-free.dev", "*.ngrok-free.app", "*.ngrok.app", "*.ngrok.dev", "*.ngrok.io"],
  partialPrefetching: true,
  images: {
    // Serve modern formats; product images are stored as WebP sources.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1600, 1920],
    imageSizes: [64, 96, 128, 200, 256, 320],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  turbopack: {
    // pin the workspace root to this project (a stray lockfile exists higher up)
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
