"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, LogOut, Star, Trash2, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePdfTransfer } from "@/context/PdfTransferContext";
import { TOOLS } from "@/data/tools";
import { formatBytes } from "@/lib/pdfProcessors";
import { getSupabase } from "@/lib/supabaseClient";

export default function AccountPage() {
  const router = useRouter();
  const { user, ready, logout, updateProfile, deleteAccount } = useAuth();
  const { stats } = usePdfTransfer();
  const [name, setName] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (ready && !user) {
      router.replace("/connexion");
      return;
    }
    if (user) {
      setName(user.name);
      const supabase = getSupabase();
      if (supabase) {
        supabase
          .from("user_preferences")
          .select("favorites")
          .eq("user_id", user.id)
          .maybeSingle()
          .then(({ data }) => {
            if (Array.isArray(data?.favorites)) {
              setFavorites(data.favorites);
              return;
            }
            try {
              setFavorites(JSON.parse(localStorage.getItem("oneclicpdf-favorites") || "[]"));
            } catch {}
          });
      }
    }
  }, [ready, user, router]);

  if (!ready || !user) return null;

  const favoriteTools = TOOLS.filter((t) => favorites.includes(t.slug));

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      await updateProfile(name);
      setSavedMsg("Profil mis à jour.");
      setTimeout(() => setSavedMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err?.message || "Erreur lors de la mise à jour.");
    }
  };

  const handleDelete = async () => {
    setErrorMsg("");
    try {
      await deleteAccount();
      router.push("/");
    } catch (err) {
      setErrorMsg(err?.message || "Impossible de supprimer le compte.");
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Bonjour, {user.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => { await logout(); router.push("/"); }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-black uppercase tracking-wider text-slate-400">Activité synchronisée</p>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.count}</p>
              <p className="text-xs text-slate-500">
                fichier(s) traité(s) localement ({formatBytes(stats.bytesProcessed)})
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400">
            <Star className="h-3.5 w-3.5 text-amber-500" /> Outils favoris
          </p>
          {favoriteTools.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {favoriteTools.map((t) => (
                <Link
                  key={t.slug}
                  href={`/${t.slug}`}
                  className="rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                >
                  {t.name}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">
              Ajoutez des étoiles ★ sur vos outils préférés depuis l'accueil pour les retrouver ici.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-black text-slate-900 dark:text-white">Informations du compte</h2>
        <form onSubmit={handleSave} className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <label className="block text-xs font-bold uppercase text-slate-500">Nom affiché</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="option-input mt-1" />
          </div>
          <button type="submit" className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-black text-white hover:bg-rose-700">
            Enregistrer
          </button>
        </form>
        {savedMsg && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> {savedMsg}
          </p>
        )}
        {errorMsg && (
          <p className="mt-3 text-xs font-bold text-red-600">{errorMsg}</p>
        )}

        <div className="mt-8 border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
          >
            <Trash2 className="h-4 w-4" />
            Supprimer définitivement mon compte
          </button>
        </div>
      </div>
    </main>
  );
}
