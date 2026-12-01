import Link from "next/link";
import { ShieldCheck, Sparkles, Zap } from "lucide-react";

export const metadata = {
  title: "À propos de OneClicPDF",
  description: "Découvrez OneClicPDF : des outils PDF simples, gratuits et respectueux de votre vie privée, directement dans votre navigateur."
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">À propos de OneClicPDF</h1>
      <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
        OneClicPDF a été pensé avec un objectif simple : proposer des outils PDF pratiques, clairs et accessibles gratuitement au quotidien, sans avoir besoin d'envoyer ses documents personnels sur un serveur distant.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "Respect de vos documents", desc: "Les fichiers que vous ouvrez restent sur votre appareil : les traitements s'effectuent directement dans votre navigateur." },
          { icon: Zap, title: "Simplicité au quotidien", desc: "Enchaînez plusieurs opérations ou utilisez un seul outil en quelques clics, sur ordinateur comme sur mobile." },
          { icon: Sparkles, title: "Service gratuit", desc: "Le site est financé de manière transparente par des espaces publicitaires discrets afin de rester gratuit pour tous." }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <Icon className="mb-3 h-6 w-6 text-rose-600" />
              <h2 className="text-base font-black text-slate-900 dark:text-white">{item.title}</h2>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link href="/" className="text-sm font-bold text-rose-600 hover:underline">
          ← Retour aux outils PDF
        </Link>
        <Link href="/guides" className="text-sm font-bold text-slate-600 hover:text-rose-600 dark:text-slate-300">
          Consulter nos guides pratiques →
        </Link>
      </div>
    </main>
  );
}
