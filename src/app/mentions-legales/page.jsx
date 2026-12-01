import Link from "next/link";

export const metadata = {
  title: "Mentions légales",
  description: "Mentions légales et informations réglementaires du site OneClicPDF."
};

export default function LegalNoticePage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Mentions légales</h1>

      <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">1. Éditeur du service</h2>
          <p className="mt-2">
            Le site <strong>OneClicPDF</strong> est édité à titre indépendant. Pour toute question relative au fonctionnement du site ou à vos droits, vous pouvez contacter l'équipe éditoriale à l'adresse{" "}
            <a href="mailto:contact@oneclicpdf.com" className="font-bold text-rose-600 underline">contact@oneclicpdf.com</a>{" "}
            ou via le <Link href="/contact" className="font-bold text-rose-600 underline">formulaire de contact</Link>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">2. Hébergement et sécurité</h2>
          <p className="mt-2">
            Les pages de l'application sont diffusées via une infrastructure cloud HTTPS sécurisée. Les fichiers PDF importés par les utilisateurs ne sont ni transmis ni hébergés sur des serveurs distants.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">3. Données personnelles et cookies</h2>
          <p className="mt-2">
            Les informations relatives au traitement local des fichiers, à l'espace compte facultatif et à l'utilisation des cookies publicitaires Google AdSense sont détaillées dans notre{" "}
            <Link href="/confidentialite" className="font-bold text-rose-600 underline">Politique de confidentialité</Link>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">4. Propriété intellectuelle</h2>
          <p className="mt-2">
            L'ensemble des textes, guides, éléments graphiques et interfaces du site OneClicPDF sont protégés par le droit d'auteur. Toute reproduction non autorisée est interdite.
          </p>
        </section>
      </div>
    </main>
  );
}
