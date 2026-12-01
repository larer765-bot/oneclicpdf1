"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, FileText, Menu, Moon, Sun, User, X } from "lucide-react";
import { CATEGORIES, TOOLS } from "@/data/tools";
import { getToolIcon } from "@/lib/toolIcons";
import { usePdfTransfer } from "@/context/PdfTransferContext";
import { useAuth } from "@/context/AuthContext";

const QUICK_LINKS = [
  { href: "/fusionner-pdf", label: "Fusionner" },
  { href: "/diviser-pdf", label: "Diviser" },
  { href: "/compresser-pdf", label: "Compresser" },
  { href: "/signer-pdf", label: "Signer" },
  { href: "/guides", label: "Guides" }
];

export default function SiteHeader() {
  const { theme, toggleTheme } = usePdfTransfer();
  const { user, ready } = useAuth();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white shadow-md shadow-rose-200 dark:shadow-none">
            <FileText className="h-5 w-5" />
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
            OneClic<span className="text-rose-600">PDF</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-extrabold uppercase tracking-wide text-slate-700 transition hover:text-rose-600 dark:text-slate-200 dark:hover:text-rose-400"
            >
              {item.label}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-black uppercase tracking-wide text-slate-800 transition hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-100"
            >
              Tous les outils
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {megaOpen && (
              <div className="absolute right-0 top-full pt-2">
                <div className="grid w-[720px] grid-cols-3 gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  {CATEGORIES.filter((c) => c.id !== "tout").map((cat) => {
                    const catTools = TOOLS.filter((t) => t.category === cat.id);
                    return (
                      <div key={cat.id}>
                        <p className={`mb-2 text-[10px] font-black uppercase tracking-wider ${cat.color}`}>
                          {cat.label}
                        </p>
                        <ul className="space-y-1">
                          {catTools.map((t) => {
                            const Icon = getToolIcon(t.slug);
                            return (
                              <li key={t.slug}>
                                <Link
                                  href={`/${t.slug}`}
                                  onClick={() => setMegaOpen(false)}
                                  className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                  <Icon className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                                  <span className="truncate">{t.name}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          {ready && (
            user ? (
              <Link
                href="/compte"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-100"
              >
                <User className="h-3.5 w-3.5 text-rose-600" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/connexion"
                  className="rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Connexion
                </Link>
                <Link
                  href="/inscription"
                  className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-black text-white shadow-sm hover:bg-rose-700"
                >
                  Inscription
                </Link>
              </div>
            )
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Basculer le thème sombre ou clair"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu mobile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-3 flex flex-wrap gap-2">
            <Link href="/guides" onClick={() => setMobileOpen(false)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Guides pratiques
            </Link>
            {!user && (
              <>
                <Link href="/connexion" onClick={() => setMobileOpen(false)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  Connexion
                </Link>
                <Link href="/inscription" onClick={() => setMobileOpen(false)} className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-black text-white">
                  Inscription
                </Link>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TOOLS.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.slug}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-900 dark:text-slate-200"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
