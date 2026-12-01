import Link from "next/link";

export const metadata = {
  title: "Politique de confidentialité",
  description: "Politique de confidentialité OneClicPDF : traitement 100 % local des documents PDF, compte Supabase facultatif, cookies et Google AdSense."
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Politique de confidentialité</h1>
      <p className="mt-2 text-xs font-bold text-slate-400">Dernière mise à jour : Décembre 2026</p>

      <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">1. Traitement local de vos fichiers PDF</h2>
          <p className="mt-2">
            Tous les outils de OneClicPDF (fusion, découpe, compression, signature, censure, conversion) s'exécutent intégralement côté client dans la mémoire de votre navigateur. Aucun document, aucune image ni aucune signature n'est téléversé, stocké ou analysé sur nos serveurs ou notre base de données.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">2. Compte utilisateur facultatif et messages de contact</h2>
          <p className="mt-2">
            L'inscription sur OneClicPDF est entièrement facultative : tous les outils restent accessibles librement sans compte. Si vous choisissez de créer un compte, votre nom, votre adresse e-mail, vos favoris et vos compteurs d'utilisation sont enregistrés de manière sécurisée dans notre base de données Supabase (authentification chiffrée et contrôle d'accès par utilisateur). Les messages envoyés depuis la page Contact y sont également conservés le temps de traiter votre demande.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">3. Publicité et Google AdSense</h2>
          <p className="mt-2">
            OneClicPDF utilise Google AdSense pour afficher des annonces permettant de maintenir la gratuité du service. En fonction de votre choix dans le bandeau de consentement (RGPD), Google et ses partenaires peuvent utiliser des cookies pour diffuser des annonces personnalisées ou limiter l'affichage à des annonces non personnalisées.
          </p>
          <p className="mt-2">
            Vous pouvez consulter les règles de Google relatives à la publicité et gérer vos préférences sur{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="font-bold text-rose-600 underline">
              adssettings.google.com
            </a>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">4. Vos droits (RGPD)</h2>
          <p className="mt-2">
            Conformément au Règlement Général sur la Protection des Données (RGPD), vous pouvez modifier ou retirer votre consentement aux cookies à tout moment via le lien « Gérer les cookies » en pied de page, supprimer définitivement votre compte en un clic depuis votre espace{" "}
            <Link href="/compte" className="font-bold text-rose-600 underline">Mon compte</Link>, ou nous écrire via la page{" "}
            <Link href="/contact" className="font-bold text-rose-600 underline">Contact</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
