import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60">
        <FileQuestion className="h-7 w-7" />
      </div>
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Page introuvable</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        L'adresse demandée n'existe pas ou a été déplacée. Retrouvez tous nos outils PDF depuis l'accueil.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-black text-white hover:bg-rose-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l'accueil
      </Link>
    </main>
  );
}
