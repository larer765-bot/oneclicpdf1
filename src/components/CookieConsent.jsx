"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

function applyAdConsent(status) {
  const granted = status === "accepted";
  try {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = granted ? 0 : 1;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        ad_storage: granted ? "granted" : "denied",
        ad_user_data: granted ? "granted" : "denied",
        ad_personalization: granted ? "granted" : "denied"
      });
    }
  } catch {
    // Ignore if scripts blocked
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("oneclicpdf-consent");
      if (!saved) {
        setVisible(true);
        applyAdConsent("rejected");
      } else {
        applyAdConsent(saved);
      }
    } catch {
      // Ignore
    }

    const openHandler = () => setVisible(true);
    window.addEventListener("oneclicpdf-open-consent", openHandler);
    return () => window.removeEventListener("oneclicpdf-open-consent", openHandler);
  }, []);

  const saveConsent = (status) => {
    try {
      localStorage.setItem("oneclicpdf-consent", status);
    } catch {
      // Ignore
    }
    applyAdConsent(status);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
            <Shield className="h-4 w-4 text-rose-600" />
            Respect de votre vie privée (RGPD)
          </p>
          <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Vos fichiers PDF restent 100 % sur votre appareil. Pour financer la gratuité du service, Google AdSense peut afficher des annonces personnalisées avec votre accord, ou non personnalisées en cas de refus.{" "}
            <Link href="/confidentialite" className="font-bold text-rose-600 underline">
              Politique de confidentialité
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => saveConsent("rejected")}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Refuser
          </button>
          <button
            type="button"
            onClick={() => saveConsent("accepted")}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-black text-white shadow hover:bg-rose-700"
          >
            Accepter tout
          </button>
        </div>
      </div>
    </div>
  );
}
