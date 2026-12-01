export const GUIDES = [
  {
    slug: "compresser-pdf-sans-perte",
    title: "Comment compresser un PDF pour l'e-mail sans perdre en lisibilité",
    description: "Découvrez les méthodes concrètes pour alléger un document PDF trop lourd avant de l'envoyer par messagerie ou de le déposer sur un portail administratif.",
    readTime: "3 min",
    relatedTool: "compresser-pdf",
    sections: [
      {
        heading: "Pourquoi certains fichiers PDF sont-ils si volumineux ?",
        body: "La majorité des PDF lourds contiennent des images ou des pages scannées en très haute définition (300 DPI ou plus), ainsi que des polices et métadonnées accumulées lors d'exports successifs. Un simple document texte dépasse rarement quelques centaines de kilo-octets."
      },
      {
        heading: "Choisir le bon niveau de compression selon votre usage",
        body: "Pour un dossier contenant uniquement du texte vectoriel, une compression structurelle légère suffit à réorganiser les flux sans altérer un seul pixel. Pour des scans ou brochures illustrées, le mode Recommandé réduit la résolution des images à un niveau optimal pour la lecture à l'écran."
      },
      {
        heading: "Astuce supplémentaire : retirer les pages inutiles avant de compresser",
        body: "Avant de lancer la compression, pensez à supprimer d'éventuelles pages blanches ou annexes superflues. Vous obtiendrez un fichier encore plus léger et plus agréable à consulter."
      }
    ]
  },
  {
    slug: "signer-pdf-sans-imprimante",
    title: "Comment signer un document PDF proprement sans imprimante",
    description: "Apprenez à apposer votre signature manuscrite sur un contrat, une attestation ou un devis directement depuis votre navigateur.",
    readTime: "3 min",
    relatedTool: "signer-pdf",
    sections: [
      {
        heading: "Éviter l'impression-scan inutile",
        body: "Imprimer un PDF pour le signer à la main puis le scanner dégrade la netteté du texte et alourdit le fichier. En signant directement sur la version numérique, le document reste net, lisible et prêt à être archivé."
      },
      {
        heading: "Trois façons de créer votre signature",
        body: "Vous pouvez tracer votre signature à la souris ou au doigt sur écran tactile, générer une signature calligraphiée à partir de votre nom, ou importer une photo propre sur fond transparent. Placez-la ensuite à l'endroit exact sur la page."
      },
      {
        heading: "Figer le document après signature",
        body: "Si le document contient des champs de formulaire modifiables, il est conseillé d'utiliser ensuite l'outil Archiver & Aplatir PDF afin de figer l'ensemble des éléments avant l'envoi définitif."
      }
    ]
  },
  {
    slug: "proteger-donnees-sensibles-pdf",
    title: "Comment masquer définitivement des données sensibles dans un PDF",
    description: "Pourquoi un simple rectangle dessiné par-dessus un texte ne suffit pas, et comment censurer un PDF de manière réellement irréversible.",
    readTime: "4 min",
    relatedTool: "censurer-pdf",
    sections: [
      {
        heading: "Le piège du simple rectangle noir",
        body: "Dans beaucoup d'éditeurs basiques, dessiner une forme noire par-dessus un numéro de téléphone ou un IBAN ne supprime pas le texte caché dessous : il reste sélectionnable par un simple copier-coller."
      },
      {
        heading: "Comment fonctionne une vraie censure sécurisée",
        body: "Pour garantir qu'aucune information ne puisse être récupérée, les pages contenant une censure doivent être aplaties après le tracé des zones noires. Les données textuelles situées sous les rectangles sont alors définitivement détruites."
      },
      {
        heading: "Ne pas oublier les métadonnées cachées",
        body: "Un fichier PDF enregistre souvent le nom de l'auteur, le logiciel utilisé et la date de création. Pensez à vérifier ou effacer ces métadonnées avant de publier un document publiquement."
      }
    ]
  },
  {
    slug: "traitement-pdf-local-confidentialite",
    title: "Pourquoi le traitement PDF dans le navigateur protège mieux vos documents",
    description: "Comprendre la différence entre les outils PDF basés sur des serveurs distants et le traitement 100 % local côté client.",
    readTime: "3 min",
    relatedTool: "fusionner-pdf",
    sections: [
      {
        heading: "Que deviennent vos fichiers sur les services classiques ?",
        body: "Dans le modèle traditionnel, votre pièce d'identité, fiche de paie ou contrat est envoyé via Internet vers un serveur tiers qui effectue la tâche avant de vous renvoyer le résultat. Même avec une suppression automatique promise, le fichier transite hors de votre appareil."
      },
      {
        heading: "Le fonctionnement local dans votre navigateur",
        body: "Les navigateurs modernes permettent aujourd'hui de manipuler, découper, fusionner et convertir des PDF directement dans la mémoire de votre ordinateur ou téléphone. Vos fichiers ne quittent à aucun moment votre appareil et le traitement démarre instantanément."
      }
    ]
  }
];

export function getGuideBySlug(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
