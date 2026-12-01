"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lock,
  Search,
  Sparkles,
  Star,
  WandSparkles,
  Zap
} from "lucide-react";
import { CATEGORIES, TOOLS } from "@/data/tools";
import { getToolIcon } from "@/lib/toolIcons";
import AdBanner from "@/components/AdBanner";
import { useAuth } from "@/context/AuthContext";
import { getSupabase } from "@/lib/supabaseClient";

export default function HomePage() {
  const { user } = useAuth();
  const [category, setCategory] = useState("tout");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [recentSlugs, setRecentSlugs] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    try {
      setFavorites(JSON.parse(localStorage.getItem("oneclicpdf-favorites") || "[]"));
      setRecentSlugs(JSON.parse(localStorage.getItem("oneclicpdf-recent") || "[]"));
    } catch {
      // Ignore storage errors
    }

    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !user) return;
    supabase
      .from("user_preferences")
      .select("favorites")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (Array.isArray(data?.favorites)) {
          setFavorites(data.favorites);
          try {
            localStorage.setItem("oneclicpdf-favorites", JSON.stringify(data.favorites));
          } catch {}
        }
      });
  }, [user]);

  const toggleFavorite = (event, slug) => {
    event.preventDefault();
    event.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem("oneclicpdf-favorites", JSON.stringify(next));
      } catch {
        // Ignore
      }
      const supabase = getSupabase();
      if (supabase && user) {
        supabase
          .from("user_preferences")
          .upsert({ user_id: user.id, favorites: next, updated_at: new Date().toISOString() })
          .then(() => {});
      }
      return next;
    });
  };

  const trackRecent = (slug) => {
    setRecentSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 6);
      try {
        localStorage.setItem("oneclicpdf-recent", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const visibleTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCat = category === "tout" || tool.category === category;
      const matchesSearch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.short.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [category, search]);

  return (
    <main className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-100 bg-gradient-to-b from-rose-50/50 via-white to-white dark:border-slate-900 dark:from-rose-950/20 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 text-center">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-black text-rose-600 shadow-sm dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400">
            <Sparkles className="h-3.5 w-3.5" />
            25 outils PDF 100 % gratuits · Zéro envoi sur serveur
          </div>

          <h1 className="mx-auto max-w-4xl text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Des outils PDF simples,{" "}
            <span className="text-rose-600">rapides et privés</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
            Fusionnez, divisez, compressez, signez, censurez et convertissez vos PDF directement dans votre navigateur, sans compte obligatoire et sans envoi sur un serveur.
          </p>

          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un outil (ex : fusionner, signer, word, censurer...) — Ctrl+K"
              className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-sm text-slate-800 shadow-xl shadow-slate-200/40 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:shadow-none dark:focus:ring-rose-950"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/studio-workflow"
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-xs font-black text-white shadow-md transition hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700"
            >
              <WandSparkles className="h-4 w-4" />
              Essayer le Studio Workflow 1-Clic
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/signer-pdf"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Signer un PDF visuellement
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        {(recentSlugs.length > 0 || favorites.length > 0) && (
          <div className="mb-6 grid gap-4 md:grid-cols-2">
            {favorites.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="mb-2.5 text-xs font-black uppercase tracking-wider text-slate-500">
                  Vos favoris
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOOLS.filter((t) => favorites.includes(t.slug)).map((t) => (
                    <Link
                      key={t.slug}
                      href={`/${t.slug}`}
                      className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {recentSlugs.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="mb-2.5 text-xs font-black uppercase tracking-wider text-slate-500">
                  Récemment utilisés
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOOLS.filter((t) => recentSlugs.includes(t.slug))
                    .sort((a, b) => recentSlugs.indexOf(a.slug) - recentSlugs.indexOf(b.slug))
                    .map((t) => (
                      <Link
                        key={t.slug}
                        href={`/${t.slug}`}
                        className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                      >
                        {t.name}
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-black transition ${
                category === cat.id
                  ? "bg-slate-900 text-white dark:bg-rose-600"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {visibleTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleTools.map((tool) => {
              const Icon = getToolIcon(tool.slug);
              const isFav = favorites.includes(tool.slug);
              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  onClick={() => trackRecent(tool.slug)}
                  className="group flex min-h-44 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-rose-300 hover:shadow-xl hover:shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-700 dark:hover:shadow-none"
                >
                  <div>
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition group-hover:bg-rose-600 group-hover:text-white dark:bg-rose-950/60 dark:text-rose-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <button
                        type="button"
                        aria-label={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                        onClick={(e) => toggleFavorite(e, tool.slug)}
                        className={`rounded-lg p-1.5 transition ${
                          isFav ? "text-amber-500" : "text-slate-300 hover:text-amber-500 dark:text-slate-600"
                        }`}
                      >
                        <Star className={`h-4 w-4 ${isFav ? "fill-amber-500" : ""}`} />
                      </button>
                    </div>
                    <h2 className="text-base font-black text-slate-900 group-hover:text-rose-600 dark:text-white dark:group-hover:text-rose-400">
                      {tool.name}
                    </h2>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {tool.short}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      100 % Local
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-rose-600 dark:text-slate-600" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700">
            <Search className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 font-bold text-slate-600 dark:text-slate-300">Aucun outil trouvé</p>
            <button
              type="button"
              onClick={() => { setSearch(""); setCategory("tout"); }}
              className="mt-3 text-sm font-bold text-rose-600"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}

        <AdBanner />

        <div className="mt-12 rounded-3xl border border-slate-200 bg-slate-50 p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
              Un fonctionnement simple et respectueux de vos documents
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              OneClicPDF réunit les outils du quotidien dans une interface claire, tout en gardant vos fichiers sur votre propre appareil.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Traitement 100 % local",
                desc: "Vos contrats, factures et pièces d'identité ne sont pas téléversés sur un serveur externe : tout est exécuté dans votre navigateur."
              },
              {
                icon: Zap,
                title: "Enchaînement en 1 clic",
                desc: "Passez directement d'un outil à un autre (par exemple Fusionner puis Compresser ou Signer) sans avoir à retélécharger votre document."
              },
              {
                icon: Cpu,
                title: "Aperçu visuel pratique",
                desc: "Grille de miniatures interactive, signature manuscrite par clic, rognage en direct, censure définitive et comparaison côte à côte."
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-4 border-t border-slate-200 pt-8 md:grid-cols-2 dark:border-slate-800">
            {[
              "25 outils complets 100 % gratuits, sans filigrane publicitaire ajouté.",
              "Compatible Windows, Mac, Linux, iPhone et Android.",
              "Censure sécurisée par aplatissement : le texte masqué est détruit.",
              "Export Word (.docx), Excel (.csv), Markdown (.md) et JPG/PNG jusqu'à 300 DPI."
            ].map((bullet) => (
              <div key={bullet} className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
