"use client";

import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";

export default function SiteFooter() {
  const openConsent = () => {
    window.dispatchEvent(new CustomEvent("oneclicpdf-open-consent"));
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white">
                <FileText className="h-4 w-4" />
              </div>
              <span className="text-lg font-black text-slate-900 dark:text-white">
                OneClic<span className="text-rose-600">PDF</span>
              </span>
            </Link>
            <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
              25 outils PDF gratuits et simples d'utilisation, exécutés localement dans votre navigateur sans envoi sur un serveur.
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Confidentialité native garantie
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Outils populaires
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <li><Link href="/fusionner-pdf" className="hover:text-rose-600">Fusionner PDF</Link></li>
              <li><Link href="/diviser-pdf" className="hover:text-rose-600">Diviser PDF</Link></li>
              <li><Link href="/compresser-pdf" className="hover:text-rose-600">Compresser PDF</Link></li>
              <li><Link href="/signer-pdf" className="hover:text-rose-600">Signer un PDF</Link></li>
              <li><Link href="/studio-workflow" className="hover:text-rose-600">Studio Workflow 1-Clic</Link></li>
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Guides &amp; Compte
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <li><Link href="/guides" className="hover:text-rose-600">Guides pratiques PDF</Link></li>
              <li><Link href="/pdf-en-word" className="hover:text-rose-600">PDF en Word (.docx)</Link></li>
              <li><Link href="/censurer-pdf" className="hover:text-rose-600">Censurer un PDF</Link></li>
              <li><Link href="/inscription" className="hover:text-rose-600">Créer un compte (facultatif)</Link></li>
              <li><Link href="/connexion" className="hover:text-rose-600">Connexion</Link></li>
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              Informations &amp; Légal
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <li><Link href="/a-propos" className="hover:text-rose-600">À propos de OneClicPDF</Link></li>
              <li><Link href="/confidentialite" className="hover:text-rose-600">Politique de confidentialité</Link></li>
              <li><Link href="/conditions" className="hover:text-rose-600">Conditions d'utilisation</Link></li>
              <li><Link href="/mentions-legales" className="hover:text-rose-600">Mentions légales</Link></li>
              <li><Link href="/contact" className="hover:text-rose-600">Contact</Link></li>
              <li>
                <button type="button" onClick={openConsent} className="font-bold text-rose-600 hover:underline">
                  Gérer les cookies
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} OneClicPDF. Tous droits réservés.</p>
          <p>Traitement PDF côté navigateur.</p>
        </div>
      </div>
    </footer>
  );
}
