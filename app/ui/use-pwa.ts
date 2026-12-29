import { useEffect, useState } from "react";

interface InstallEvent extends Event {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function usePwa() {
  const [online, setOnline] = useState(true);
  const [installed, setInstalled] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [workerError, setWorkerError] = useState(false);
  const [promptEvent, setPrompt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const updateNetwork = () => setOnline(navigator.onLine);
    const updateDisplay = () => setInstalled(standalone.matches);
    const capturePrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const markInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    updateNetwork();
    updateDisplay();
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", markInstalled);
    standalone.addEventListener("change", updateDisplay);

    let mounted = true;
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator && window.isSecureContext) {
      const check = () => {
        if (mounted && navigator.serviceWorker.controller) setOfflineReady(true);
      };
      navigator.serviceWorker.addEventListener("controllerchange", check);
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((registration) => {
        function watch(worker: ServiceWorker | null) {
          if (!worker) return;
          const changed = () => {
            if (mounted && !navigator.serviceWorker.controller && worker?.state === "redundant") setWorkerError(true);
          };
          worker.addEventListener("statechange", changed);
          changed();
        }
        watch(registration.installing);
        registration.addEventListener("updatefound", () => watch(registration.installing));
        check();
      }).catch(() => { if (mounted) setWorkerError(true); });
      return () => {
        mounted = false;
        navigator.serviceWorker.removeEventListener("controllerchange", check);
        cleanEvents();
      };
    }
    return cleanEvents;

    function cleanEvents() {
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", markInstalled);
      standalone.removeEventListener("change", updateDisplay);
    }
  }, []);

  async function install() {
    if (!promptEvent) return "unavailable";
    try {
      const { outcome } = await promptEvent.prompt();
      if (outcome === "accepted") setInstalled(true);
      return outcome;
    } catch {
      return "unavailable";
    } finally {
      setPrompt(null);
    }
  }

  return { online, installed, offlineReady, workerError, canPrompt: Boolean(promptEvent), install };
}
