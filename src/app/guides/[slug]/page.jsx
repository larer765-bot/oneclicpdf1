import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { GUIDES, getGuideBySlug } from "@/data/guides";
import { getToolBySlug } from "@/data/tools";
import AdBanner from "@/components/AdBanner";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` }
  };
}

export default function GuideDetailPage({ params }) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) notFound();

  const relatedTool = getToolBySlug(guide.relatedTool);

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/guides" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-600">
        <ArrowLeft className="h-3.5 w-3.5" />
        Tous les guides
      </Link>

      <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          <span>Temps de lecture : {guide.readTime}</span>
        </div>
        <h1 className="text-2xl font-black leading-snug text-slate-900 sm:text-3xl dark:text-white">
          {guide.title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          {guide.description}
        </p>

        <div className="mt-8 space-y-6 border-t border-slate-100 pt-8 dark:border-slate-800">
          {guide.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">{sec.heading}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{sec.body}</p>
            </section>
          ))}
        </div>

        {relatedTool && (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/60 p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
            <p className="text-xs font-black uppercase tracking-wider text-rose-600">Outil associé</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-black text-slate-900 dark:text-white">{relatedTool.name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{relatedTool.short}</p>
              </div>
              <Link
                href={`/${relatedTool.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-black text-white hover:bg-rose-700"
              >
                Utiliser l'outil <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </article>

      <AdBanner />
    </main>
  );
}
