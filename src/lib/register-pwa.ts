import { registerSW } from "virtual:pwa-register";

const delegatedPreviewHost = "";
const previewHostPattern = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;

function isPreviewOrRestrictedHost(hostname: string) {
  const host = hostname.toLowerCase();
  const firstLabel = host.split(".")[0] ?? "";
  return (
    host === delegatedPreviewHost ||
    previewHostPattern.test(firstLabel) ||
    /^project--.+-dev\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host) ||
    host === "lovableproject.com" || host.endsWith(".lovableproject.com") ||
    host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com") ||
    host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")
  );
}

export function registerAppShell() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const restricted =
    !import.meta.env.PROD ||
    window.top !== window.self ||
    isPreviewOrRestrictedHost(window.location.hostname) ||
    window.location.search.includes("sw=off");

  if (restricted) {
    void navigator.serviceWorker.getRegistrations().then((registrations) =>
      Promise.all(registrations.filter((registration) => {
        const scriptUrl = registration.active?.scriptURL ?? registration.waiting?.scriptURL ?? "";
        return new URL(scriptUrl || window.location.href).pathname === "/sw.js";
      }).map((registration) => registration.unregister())),
    );
    return;
  }

  registerSW({ immediate: true });
  void navigator.serviceWorker.ready.then(async (registration) => {
    try {
      const cache = await caches.open(`workbox-runtime-${registration.scope}`);
      const request = new Request(window.location.pathname, { credentials: "same-origin" });
      if (!await cache.match(request)) {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response);
      }
    } catch {
      // Offline fallback is best-effort; the online app remains available.
    }
  });
}
