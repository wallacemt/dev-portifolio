"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

export function useOwnerInstall() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone;
    const syncInstalled = () => setInstalled(standalone.matches || iosStandalone === true);
    const capturePrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const finishInstall = () => {
      setInstalled(true);
      setPrompt(null);
    };

    syncInstalled();
    setIsIOS(/iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", finishInstall);
    standalone.addEventListener("change", syncInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", finishInstall);
      standalone.removeEventListener("change", syncInstalled);
    };
  }, []);

  const install = async () => {
    if (!prompt) return;
    setPrompt(null);
    try {
      await prompt.prompt();
    } catch {
      toast.error("Não foi possível abrir a instalação do painel.");
    }
  };

  return { canPrompt: !installed && !!prompt, showIOSHelp: !installed && isIOS && !prompt, install };
}
