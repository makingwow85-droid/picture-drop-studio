import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  vite: {
    plugins: [VitePWA({
      outDir: "dist/client",
      registerType: "autoUpdate",
      injectRegister: null,
      devOptions: { enabled: false },
      workbox: {
        navigateFallback: null,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest,woff2}"],
        navigateFallbackDenylist: [/^\/~oauth(?:\/|$)/],
        runtimeCaching: [
          {
            urlPattern: ({ request, url }) => request.mode === "navigate" && url.pathname !== "/~oauth" && !url.pathname.startsWith("/~oauth/"),
            handler: "NetworkFirst",
            options: { networkTimeoutSeconds: 3, expiration: { maxEntries: 10, maxAgeSeconds: 86400 } },
          },
          {
            urlPattern: ({ request, url }) => url.origin === self.location.origin && url.pathname.startsWith("/__l5e/assets-v1/") && (request.destination === "image" || request.destination === "audio"),
            handler: "CacheFirst",
            options: { cacheName: "magic-media-cache", expiration: { maxEntries: 12, maxAgeSeconds: 2592000 } },
          },
        ],
      },
    })],
  },
});
