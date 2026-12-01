"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password });
      router.push("/compte");
    } catch (err) {
      setError(err?.message || "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Connexion</h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Accédez à votre espace OneClicPDF.
          </p>
        </div>

        {!configured && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            Base de données Supabase en attente de configuration (ajoutez vos clés dans <code>.env.local</code>).
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Adresse e-mail</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="option-input mt-1" placeholder="vous@exemple.com" />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Mot de passe</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="option-input mt-1" placeholder="••••••••" />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-rose-600 py-3.5 text-sm font-black text-white shadow-md shadow-rose-200 hover:bg-rose-700 disabled:opacity-60 dark:shadow-none"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800">
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-bold text-rose-600 hover:underline">
            Créer un compte gratuit
          </Link>
        </p>
      </div>
    </main>
  );
}
