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

  useEffect(() => {
    if (localStorage.getItem("oneclicpdf_install_dismissed") === "1") {
      setDismissed(true);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        Boolean((window.navigator as { standalone?: boolean }).standalone));

    if (ios && !standalone) {
      setIsIosSafari(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  const handleClose = () => {
    localStorage.setItem("oneclicpdf_install_dismissed", "1");
    setDismissed(true);
  };

  if (dismissed || (!deferredPrompt && !isIosSafari)) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
      <div className="text-sm text-gray-800">
        <p className="font-semibold">Installer OneClicPDF</p>
        {deferredPrompt ? (
          <p className="text-gray-600">
            Ajoutez l&apos;application sur votre écran pour un accès direct.
          </p>
        ) : (
          <p className="text-gray-600">
            Appuyez sur <strong>Partager</strong> puis{" "}
            <strong>Sur l&apos;écran d&apos;accueil</strong>.
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium text-white"
          >
            Installer
          </button>
        )}
        <button
          type="button"
          onClick={handleClose}
          className="rounded-lg border border-gray-300 px-2.5 py-2 text-xs text-gray-600"
        >
          Plus tard
        </button>
      </div>
    </div>
  );
}
