export const metadata = {
  title: "Conditions d'utilisation",
  description: "Conditions générales d'utilisation des outils gratuits en ligne OneClicPDF."
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Conditions d'utilisation</h1>

      <div className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">1. Objet du service</h2>
          <p className="mt-2">
            OneClicPDF met gratuitement à disposition une suite d'outils de manipulation et de conversion de documents PDF fonctionnant directement dans le navigateur de l'utilisateur.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">2. Responsabilité de l'utilisateur</h2>
          <p className="mt-2">
            Vous restez seul responsable des fichiers que vous traitez et de la vérification du résultat obtenu avant tout envoi officiel ou archivage critique. Nous recommandons de toujours conserver une copie originale de vos documents importants.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">3. Disponibilité</h2>
          <p className="mt-2">
            Le service est fourni « en l'état » sans garantie d'absence d'interruption. Nous nous réservons la possibilité d'améliorer ou de faire évoluer les fonctionnalités à tout moment.
          </p>
        </section>
      </div>
    </main>
  );
}
