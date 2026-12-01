"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register, configured } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!accepted) {
      setError("Veuillez accepter les conditions d'utilisation et la politique de confidentialité.");
      return;
    }
    setLoading(true);
    try {
      const res = await register({ name, email, password });
      if (res.needsEmailConfirmation) {
        setPendingConfirm(true);
      } else {
        router.push("/compte");
      }
    } catch (err) {
      setError(err?.message || "Impossible de créer le compte.");
    } finally {
      setLoading(false);
    }
  };

  if (pendingConfirm) {
    return (
      <main className="mx-auto max-w-md px-5 py-14">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Vérifiez votre e-mail</h1>
          <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
            Un lien de confirmation vient d'être envoyé à <strong>{email}</strong>. Cliquez sur ce lien pour activer votre compte et vous connecter.
          </p>
          <Link
            href="/connexion"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-xs font-black text-white hover:bg-rose-700"
          >
            <Mail className="h-4 w-4" />
            Aller à la connexion
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Créer un compte gratuit</h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Facultatif : retrouvez vos outils favoris et vos statistiques sur tous vos appareils.
          </p>
        </div>

        {!configured && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            Base de données Supabase en attente de configuration (ajoutez vos clés dans <code>.env.local</code>).
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Nom complet</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="option-input mt-1" placeholder="Ex : Marie Martin" />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Adresse e-mail</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="option-input mt-1" placeholder="vous@exemple.com" />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Mot de passe</label>
            <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="option-input mt-1" placeholder="6 caractères minimum" />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Confirmer le mot de passe</label>
            <input required type="password" minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="option-input mt-1" placeholder="Répétez le mot de passe" />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-rose-600" />
            <span>
              J'accepte les{" "}
              <Link href="/conditions" className="font-bold text-rose-600 underline">conditions d'utilisation</Link>{" "}
              et la{" "}
              <Link href="/confidentialite" className="font-bold text-rose-600 underline">politique de confidentialité</Link>.
            </span>
          </label>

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
            {loading ? "Création..." : "S'inscrire gratuitement"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4" />
          Vos fichiers PDF ne sont jamais envoyés vers la base de données.
        </div>

        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800">
          Vous avez déjà un compte ?{" "}
          <Link href="/connexion" className="font-bold text-rose-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}
