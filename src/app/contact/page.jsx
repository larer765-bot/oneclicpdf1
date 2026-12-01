"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { getSupabase } from "@/lib/supabaseClient";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Question générale");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setLoading(true);
    setError("");

    try {
      const supabase = getSupabase();
      if (supabase) {
        const { error: insertErr } = await supabase.from("contact_messages").insert({
          name: name.trim(),
          email: email.trim(),
          subject,
          message: message.trim()
        });
        if (insertErr) throw insertErr;
      }
      setSent(true);
    } catch {
      setError("Envoi impossible pour le moment. Vous pouvez nous écrire directement par e-mail.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Contactez OneClicPDF</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Une question sur un outil, un signalement ou une demande liée à vos données ? Écrivez-nous simplement via le formulaire ou par e-mail.
      </p>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {sent ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 className="mt-4 text-xl font-black text-slate-900 dark:text-white">Message envoyé</h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500 dark:text-slate-400">
              Merci {name}. Votre demande concernant « {subject} » a bien été enregistrée. Nous vous répondrons dans les meilleurs délais.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={`mailto:contact@oneclicpdf.com?subject=${encodeURIComponent(`[OneClicPDF] ${subject}`)}&body=${encodeURIComponent(`De: ${name} (${email})\n\n${message}`)}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Mail className="h-4 w-4" />
                Envoyer aussi par e-mail
              </a>
              <button
                type="button"
                onClick={() => { setSent(false); setMessage(""); }}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                Nouveau message
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Nom</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="option-input mt-1" placeholder="Votre nom" />
              </div>
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">E-mail</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="option-input mt-1" placeholder="vous@exemple.com" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Sujet</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="option-input mt-1">
                <option value="Question générale">Question générale</option>
                <option value="Suggestion d'amélioration">Suggestion d'amélioration</option>
                <option value="Signaler un problème">Signaler un problème technique</option>
                <option value="Confidentialité & RGPD">Confidentialité &amp; RGPD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-300">Message</label>
              <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="option-input mt-1" placeholder="Décrivez votre demande..." />
            </div>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}
            <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-black text-white hover:bg-rose-700 disabled:opacity-60">
              <Send className="h-4 w-4" />
              {loading ? "Envoi..." : "Envoyer"}
            </button>
          </form>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
          <span className="inline-flex items-center gap-2">
            <Mail className="h-4 w-4 text-rose-600" />
            contact@oneclicpdf.com
          </span>
          <span>Réponse sous 48h ouvrées.</span>
        </div>
      </div>
    </main>
  );
}
