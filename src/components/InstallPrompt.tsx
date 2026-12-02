"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [installError, setInstallError] = useState("");

  useEffect(() => {
    let alreadyDismissed = false;
    try {
      alreadyDismissed =
        window.localStorage.getItem("oneclicpdf_install_dismissed") === "1";
    } catch {
      // Storage can be unavailable in private browsing.
    }
    setDismissed(alreadyDismissed);

    const ua = window.navigator.userAgent.toLowerCase();
    const ios =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === "MacIntel" &&
        window.navigator.maxTouchPoints > 1);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        Boolean((window.navigator as { standalone?: boolean }).standalone));

    setInstalled(standalone);
    if (ios && !standalone) {
      setIsIosSafari(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };
    const handleAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowPrompt(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    const timer = window.setTimeout(() => {
      if (!alreadyDismissed && !standalone) setShowPrompt(true);
    }, 900);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (outcome === "accepted") {
        setInstalled(true);
        setShowPrompt(false);
      }
    } catch {
      setInstallError(
        "L'installation n'a pas pu démarrer. Essayez depuis le menu de votre navigateur."
      );
      setDeferredPrompt(null);
    }
  };

  const handleClose = () => {
    try {
      window.localStorage.setItem("oneclicpdf_install_dismissed", "1");
    } catch {
      // The prompt can still be dismissed for this page view.
    }
    setDismissed(true);
    setShowPrompt(false);
  };

  if (installed || dismissed || !showPrompt) return null;

  return (
    <aside
      role="dialog"
      aria-label="Installer OneClicPDF"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"
    >
      <div className="text-sm">
        <p className="font-bold">Installer OneClicPDF</p>
        {deferredPrompt ? (
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Ajoutez l&apos;application à votre appareil pour la retrouver facilement.
          </p>
        ) : isIosSafari ? (
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Dans Safari, appuyez sur <strong>Partager</strong>, puis{" "}
            <strong>Sur l&apos;écran d&apos;accueil</strong>.
          </p>
        ) : (
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Ouvrez le menu du navigateur et choisissez l&apos;option d&apos;installation
            ou d&apos;ajout à l&apos;écran d&apos;accueil.
          </p>
        )}
        {installError && (
          <p role="status" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {installError}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            Installer
          </button>
        )}
        <button
          type="button"
          onClick={handleClose}
          className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300"
        >
          Plus tard
        </button>
      </div>
    </aside>
  );
}
