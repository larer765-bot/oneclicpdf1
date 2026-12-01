import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle } from "lucide-react";
import { CATEGORIES, TOOLS, getToolBySlug } from "@/data/tools";
import { getToolIcon } from "@/lib/toolIcons";
import PdfWorkspace from "@/components/PdfWorkspace";
import AdBanner from "@/components/AdBanner";

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export function generateMetadata({ params }) {
  const tool = getToolBySlug(params.slug);
  if (!tool) return {};
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: { canonical: `/${tool.slug}` },
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
      type: "website",
      locale: "fr_FR"
    }
  };
}

export default function ToolPage({ params }) {
  const tool = getToolBySlug(params.slug);
  if (!tool) notFound();

  const category = CATEGORIES.find((c) => c.id === tool.category);
  const relatedTools = TOOLS.filter(
    (t) => t.slug !== tool.slug && (tool.nextTools?.includes(t.slug) || t.category === tool.category)
  ).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: `${tool.name} — OneClicPDF`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        description: tool.seoDescription
      },
      {
        "@type": "FAQPage",
        mainEntity: (tool.faq || []).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a }
        }))
      }
    ]
  };

  return (
    <main className="bg-[#f7f8fc] pb-16 pt-8 dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-5xl px-5">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Link href="/" className="hover:text-rose-600">Accueil</Link>
            <span>/</span>
            {category && <span>{category.label}</span>}
            <span>/</span>
            <span className="text-slate-900 dark:text-white">{tool.name}</span>
          </nav>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Tous les outils
          </Link>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {tool.name}
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-400">
            {tool.short}
          </p>
        </div>

        <PdfWorkspace tool={tool} />

        <AdBanner />

        <section className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Comment utiliser {tool.name} ?
            </h2>
            <ol className="mt-4 space-y-3">
              {(tool.steps || []).map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs leading-6 text-slate-600 dark:text-slate-300">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[11px] font-black text-white">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Les points forts OneClicPDF
            </h2>
            <ul className="mt-4 space-y-3">
              {(tool.benefits || []).map((b, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {tool.faq && tool.faq.length > 0 && (
          <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white">
              <HelpCircle className="h-5 w-5 text-rose-600" />
              Questions fréquentes sur {tool.name}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {tool.faq.map((item, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">{item.q}</h3>
                  <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-400">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {relatedTools.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-black text-slate-900 dark:text-white">
              Outils complémentaires recommandés
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedTools.map((rel) => {
                const Icon = getToolIcon(rel.slug);
                return (
                  <Link
                    key={rel.slug}
                    href={`/${rel.slug}`}
                    className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-rose-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-black text-slate-900 group-hover:text-rose-600 dark:text-white">
                      {rel.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{rel.short}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                      Ouvrir <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
