import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { GUIDES } from "@/data/guides";
import AdBanner from "@/components/AdBanner";

export const metadata = {
  title: "Guides pratiques PDF",
  description: "Conseils simples et tutoriels pratiques pour compresser, signer, censurer et protéger vos documents PDF au quotidien."
};

export default function GuidesPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1 text-xs font-black text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <BookOpen className="h-3.5 w-3.5" />
          Ressources &amp; bonnes pratiques
        </div>
        <h1 className="text-3xl font-black text-slate-900 sm:text-4xl dark:text-white">
          Guides pratiques PDF
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Des explications claires pour manipuler, alléger et sécuriser vos documents numériques sans difficulté.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>Lecture : {guide.readTime}</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 group-hover:text-rose-600 dark:text-white dark:group-hover:text-rose-400">
                {guide.title}
              </h2>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                {guide.description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-black text-rose-600">
              Lire le guide <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <AdBanner />
    </main>
  );
}
