export const CATEGORIES = [
  { id: "tout", label: "TOUT", color: "text-slate-700", badge: "bg-slate-100 text-slate-700", accent: "rose" },
  { id: "organiser", label: "ORGANISER", color: "text-rose-600", badge: "bg-rose-50 text-rose-700", accent: "rose" },
  { id: "optimiser", label: "OPTIMISER", color: "text-emerald-600", badge: "bg-emerald-50 text-emerald-700", accent: "emerald" },
  { id: "convertir-en", label: "CONVERTIR EN PDF", color: "text-amber-600", badge: "bg-amber-50 text-amber-700", accent: "amber" },
  { id: "convertir-de", label: "CONVERTIR DE PDF", color: "text-orange-600", badge: "bg-orange-50 text-orange-700", accent: "orange" },
  { id: "modifier", label: "MODIFIER & SIGNER", color: "text-purple-600", badge: "bg-purple-50 text-purple-700", accent: "purple" },
  { id: "securite", label: "SÉCURITÉ & AUDIT", color: "text-blue-600", badge: "bg-blue-50 text-blue-700", accent: "blue" },
  { id: "studio", label: "STUDIO WORKFLOW", color: "text-teal-600", badge: "bg-teal-50 text-teal-700", accent: "teal" }
];

export const TOOLS = [
  {
    slug: "fusionner-pdf",
    name: "Fusionner PDF",
    category: "organiser",
    accepts: "pdf",
    multiple: true,
    featured: true,
    short: "Combinez plusieurs fichiers PDF dans l'ordre exact que vous souhaitez avec aperçu.",
    seoTitle: "Fusionner PDF en ligne gratuitement — Rapide et 100 % privé",
    seoDescription: "Assemblez plusieurs documents PDF en un seul fichier en ligne sans envoyer vos données sur un serveur. Glisser-déposer instantané et ordre personnalisable.",
    keywords: ["fusionner pdf", "assembler pdf", "combiner pdf gratuit", "joindre pdf"],
    nextTools: ["compresser-pdf", "numeros-de-pages-pdf", "signer-pdf"],
    steps: [
      "Déposez deux ou plusieurs fichiers PDF dans la zone de chargement.",
      "Réorganisez vos documents par glisser-déposer ou via les flèches de tri.",
      "Cliquez sur Fusionner PDF et téléchargez immédiatement le document combiné."
    ],
    benefits: [
      "Aucune limite artificielle sur le nombre de fichiers.",
      "Traitement local ultra-rapide : zéro temps d'attente réseau.",
      "Enchaînez directement avec la compression ou la numérotation."
    ],
    faq: [
      { q: "Mes documents restent-ils confidentiels lors de la fusion ?", a: "Oui. Contrairement aux services classiques, vos PDF ne quittent jamais votre navigateur. Toute la fusion est calculée localement sur votre appareil." },
      { q: "Puis-je modifier l'ordre des PDF avant de fusionner ?", a: "Oui, vous pouvez glisser-déposer les cartes ou utiliser les boutons Monter et Descendre pour ajuster l'ordre exact." },
      { q: "La qualité des pages originales est-elle conservée ?", a: "Oui, la fusion copie les vecteurs, polices et images d'origine sans perte de qualité." }
    ]
  },
  {
    slug: "diviser-pdf",
    name: "Diviser PDF",
    category: "organiser",
    accepts: "pdf",
    multiple: false,
    featured: true,
    short: "Sélectionnez visuellement les pages à extraire ou découpez chaque page en ZIP.",
    seoTitle: "Diviser un PDF en ligne — Extraire des pages visuellement",
    seoDescription: "Extrayez des pages précises d'un PDF ou séparez toutes les pages en fichiers individuels (ZIP) grâce à la grille de miniatures interactive.",
    keywords: ["diviser pdf", "couper pdf", "extraire pages pdf", "séparer pdf"],
    nextTools: ["fusionner-pdf", "compresser-pdf", "faire-pivoter-pdf"],
    steps: [
      "Importez votre fichier PDF pour afficher instantanément toutes ses pages en miniature.",
      "Cliquez sur les pages souhaitées, saisissez une plage (ex: 1-3, 5) ou choisissez le découpage complet.",
      "Téléchargez votre nouveau PDF ou l'archive ZIP contenant chaque page."
    ],
    benefits: [
      "Sélection visuelle par clic sur les miniatures : fini les erreurs de numéro.",
      "Mode intervalle (ex: toutes les 2 pages) ou 1 PDF par page.",
      "Aperçu haute netteté de chaque page avant export."
    ],
    faq: [
      { q: "Comment extraire uniquement certaines pages d'un PDF ?", a: "Cliquez simplement sur les miniatures des pages à garder ou entrez une plage comme 2-4, 8 puis lancez l'extraction." },
      { q: "Puis-je obtenir un fichier PDF séparé pour chaque page ?", a: "Oui, sélectionnez le mode « Chaque page en un PDF (ZIP) » pour générer une archive complète en un clic." }
    ]
  },
  {
    slug: "organiser-pdf",
    name: "Organiser PDF",
    category: "organiser",
    accepts: "pdf",
    multiple: false,
    featured: true,
    short: "Réorganisez, pivotez, dupliquez ou supprimez chaque page visuellement.",
    seoTitle: "Organiser les pages d'un PDF — Réordonner et pivoter en direct",
    seoDescription: "Studio visuel pour déplacer, supprimer, dupliquer et faire pivoter individuellement les pages d'un document PDF gratuitement.",
    keywords: ["organiser pdf", "réordonner pages pdf", "déplacer page pdf"],
    nextTools: ["numeros-de-pages-pdf", "compresser-pdf", "filigrane-pdf"],
    steps: [
      "Chargez votre document PDF pour générer la grille interactive des pages.",
      "Glissez-déposez les pages, pivotez-les individuellement ou supprimez les pages inutiles.",
      "Exportez le PDF réorganisé en un clic."
    ],
    benefits: [
      "Contrôle page par page impossible à obtenir avec un simple champ texte.",
      "Duplication rapide d'une page modèle si nécessaire.",
      "Traitement instantané sans transfert vers le cloud."
    ],
    faq: [
      { q: "Puis-je tourner une seule page sans tourner tout le document ?", a: "Oui, chaque miniature dispose de son propre bouton de rotation à 90°." },
      { q: "Que se passe-t-il si je supprime une page par erreur ?", a: "Un bouton de réinitialisation vous permet de restaurer l'ordre d'origine avant l'export." }
    ]
  },
  {
    slug: "supprimer-pages-pdf",
    name: "Supprimer des pages",
    category: "organiser",
    accepts: "pdf",
    multiple: false,
    short: "Cliquez sur les pages superflues sur la grille visuelle pour les retirer du PDF.",
    seoTitle: "Supprimer des pages d'un PDF en ligne gratuitement",
    seoDescription: "Retirez rapidement les pages blanches ou inutiles d'un PDF grâce à la prévisualisation visuelle des pages.",
    keywords: ["supprimer page pdf", "enlever page pdf", "retirer pages pdf"],
    nextTools: ["compresser-pdf", "numeros-de-pages-pdf", "fusionner-pdf"],
    steps: [
      "Déposez le PDF dont vous souhaitez retirer des pages.",
      "Cliquez sur chaque page à supprimer (elle est barrée visuellement).",
      "Téléchargez votre PDF nettoyé."
    ],
    benefits: [
      "Repérage immédiat des pages blanches ou annexes grâce aux miniatures.",
      "Préservation totale des pages conservées.",
      "Aucun compte requis, gratuit et illimité."
    ],
    faq: [
      { q: "Puis-je supprimer plusieurs pages non consécutives ?", a: "Oui, cliquez sur autant de pages que vous le souhaitez avant de valider." }
    ]
  },
  {
    slug: "compresser-pdf",
    name: "Compresser PDF",
    category: "optimiser",
    accepts: "pdf",
    multiple: false,
    featured: true,
    short: "Réduisez réellement le poids de votre PDF avec 3 niveaux de compression.",
    seoTitle: "Compresser PDF en ligne — Réduire la taille sans perte visible",
    seoDescription: "Allégez vos fichiers PDF trop lourds pour l'envoi par e-mail avec 3 niveaux d'optimisation (Légère, Recommandée, Extrême).",
    keywords: ["compresser pdf", "réduire taille pdf", "alléger pdf gratuit"],
    nextTools: ["signer-pdf", "filigrane-pdf", "modifier-metadata"],
    steps: [
      "Sélectionnez votre document PDF volumineux.",
      "Choisissez le niveau de compression : Légère (structurelle), Recommandée ou Extrême.",
      "Comparez le poids avant/après et téléchargez le fichier optimisé."
    ],
    benefits: [
      "Compression réelle des pages lourdes et images intégrées.",
      "Garantie intelligente : si un niveau n'allège pas le fichier, la version la plus légère est conservée.",
      "Affichage transparent du gain réel en Mo et en pourcentage."
    ],
    faq: [
      { q: "Quelle option choisir pour envoyer un PDF par e-mail ?", a: "Le mode « Recommandée » réduit fortement les images haute résolution tout en gardant un texte parfaitement lisible." },
      { q: "Pourquoi certains PDF déjà optimisés baissent-ils peu ?", a: "Un PDF contenant uniquement du texte vectoriel est déjà très léger. Le mode « Légère » nettoie alors les métadonnées superflues." }
    ]
  },
  {
    slug: "reparer-pdf",
    name: "Réparer PDF",
    category: "optimiser",
    accepts: "pdf",
    multiple: false,
    short: "Reconstruisez la structure d'un PDF endommagé ou illisible par certains lecteurs.",
    seoTitle: "Réparer un fichier PDF endommagé en ligne gratuitement",
    seoDescription: "Récupérez et reconstruisez un document PDF corrompu ou bloqué à l'ouverture grâce à notre double moteur de réparation local.",
    keywords: ["réparer pdf", "pdf corrompu", "récupérer pdf endommagé"],
    nextTools: ["compresser-pdf", "pdf-en-jpg", "modifier-metadata"],
    steps: [
      "Importez le fichier PDF qui pose problème.",
      "Notre moteur tente d'abord une reconstruction structurelle, puis une récupération visuelle page par page si besoin.",
      "Téléchargez un nouveau PDF propre et standardisé."
    ],
    benefits: [
      "Double moteur de secours (structurel + rendu PDF.js).",
      "Corrige les tables de références cassées et en-têtes incomplets.",
      "Zéro envoi sur Internet d'un document sensible."
    ],
    faq: [
      { q: "Quels problèmes ce outil peut-il corriger ?", a: "Il répare les erreurs de structure XRef, les flux mal fermés et permet souvent de réextraire les pages lisibles." }
    ]
  },
  {
    slug: "pdf-en-pdfa",
    name: "Archiver & Aplatir PDF",
    category: "optimiser",
    accepts: "pdf",
    multiple: false,
    short: "Aplatissez formulaires et annotations pour un archivage stable à long terme.",
    seoTitle: "Aplatir un PDF et préparer l'archivage (PDF/A) en ligne",
    seoDescription: "Figez les champs de formulaires, signatures et annotations dans votre PDF et normalisez les métadonnées pour un archivage durable.",
    keywords: ["aplatir pdf", "pdf en pdfa", "archiver pdf", "figer formulaire pdf"],
    nextTools: ["compresser-pdf", "modifier-metadata", "signer-pdf"],
    steps: [
      "Déposez le PDF contenant des formulaires ou des annotations.",
      "Activez l'aplatissement des champs et la normalisation des métadonnées d'archive.",
      "Téléchargez un document figé prêt pour l'archivage."
    ],
    benefits: [
      "Empêche toute modification accidentelle des champs de formulaire remplis.",
      "Standardise les métadonnées documentaires (Producteur, Date, Titre).",
      "Améliore la compatibilité d'impression sur tous les systèmes."
    ],
    faq: [
      { q: "Pourquoi aplatir un PDF avant de l'envoyer ?", a: "L'aplatissement fusionne les champs saisis dans le contenu de la page pour qu'ils s'affichent à l'identique sur mobile et ordinateur." }
    ]
  },
  {
    slug: "jpg-en-pdf",
    name: "Images en PDF",
    category: "convertir-en",
    accepts: "images",
    multiple: true,
    featured: true,
    short: "Convertissez vos images JPG, PNG et WebP en un document PDF mis en page.",
    seoTitle: "Convertir JPG, PNG et WebP en PDF gratuitement en ligne",
    seoDescription: "Transformez vos photos et captures d'écran (JPG, PNG, WebP) en un PDF unique avec choix du format A4, marges et ordre des images.",
    keywords: ["jpg en pdf", "image en pdf", "png en pdf", "photo en pdf"],
    nextTools: ["compresser-pdf", "numeros-de-pages-pdf", "filigrane-pdf"],
    steps: [
      "Ajoutez une ou plusieurs images JPG, PNG ou WebP.",
      "Réorganisez les images et choisissez le format (A4, Lettre, Ajusté), l'orientation et les marges.",
      "Générez votre PDF prêt à partager."
    ],
    benefits: [
      "Support natif JPG, PNG et WebP avec aperçu miniature.",
      "Mode « Ajusté à l'image » pour éviter toute bande blanche.",
      "Réorganisation instantanée avant export."
    ],
    faq: [
      { q: "Puis-je combiner des PNG et des JPG dans le même PDF ?", a: "Oui, vous pouvez mélanger JPG, PNG et WebP librement dans un même document." }
    ]
  },
  {
    slug: "markdown-en-pdf",
    name: "Markdown / Texte en PDF",
    category: "convertir-en",
    accepts: "none",
    multiple: false,
    short: "Rédigez ou importez du texte / Markdown avec aperçu et exportez un PDF soigné.",
    seoTitle: "Convertir Markdown et Texte en PDF en ligne gratuitement",
    seoDescription: "Transformez vos notes Markdown (.md) ou fichiers texte (.txt) en documents PDF propres, paginés et structurés.",
    keywords: ["markdown en pdf", "texte en pdf", "txt en pdf", "convertir md en pdf"],
    nextTools: ["numeros-de-pages-pdf", "filigrane-pdf", "modifier-metadata"],
    steps: [
      "Collez votre texte ou importez un fichier .md / .txt.",
      "Personnalisez le titre, la taille de police et les marges avec l'aperçu en direct.",
      "Exportez un PDF multipage parfaitement paginé."
    ],
    benefits: [
      "Mise en forme automatique des titres (#, ##), listes et paragraphes.",
      "Pagination automatique propre sans couper les lignes.",
      "Idéal pour rapports rapides, notes de cours et README."
    ],
    faq: [
      { q: "Les titres Markdown sont-ils mis en valeur ?", a: "Oui, les niveaux #, ## et ### ainsi que les listes à puces sont automatiquement stylisés dans le PDF." }
    ]
  },
  {
    slug: "html-en-pdf",
    name: "HTML en PDF",
    category: "convertir-en",
    accepts: "none",
    multiple: false,
    short: "Collez ou chargez du code HTML avec aperçu en direct pour créer un PDF.",
    seoTitle: "Convertir HTML en PDF en ligne — Aperçu instantané",
    seoDescription: "Transformez du code HTML ou un fichier .html en document PDF propre directement dans votre navigateur.",
    keywords: ["html en pdf", "convertir html en pdf", "page web en pdf"],
    nextTools: ["compresser-pdf", "numeros-de-pages-pdf", "filigrane-pdf"],
    steps: [
      "Collez votre code HTML ou importez un fichier .html.",
      "Vérifiez le rendu en temps réel dans la fenêtre d'aperçu sécurisée.",
      "Générez et téléchargez le PDF."
    ],
    benefits: [
      "Aperçu visuel avant génération.",
      "Support des titres, tableaux, listes et mises en forme CSS basiques.",
      "Aucune fuite de données confidentielles (factures, devis HTML)."
    ],
    faq: [
      { q: "Puis-je convertir une facture générée en HTML ?", a: "Oui, collez le code HTML ou importez le fichier .html pour obtenir un PDF net." }
    ]
  },
  {
    slug: "pdf-en-jpg",
    name: "PDF en JPG / PNG",
    category: "convertir-de",
    accepts: "pdf",
    multiple: false,
    featured: true,
    short: "Exportez chaque page de votre PDF en image JPG ou PNG haute résolution.",
    seoTitle: "Convertir PDF en JPG ou PNG haute définition gratuitement",
    seoDescription: "Transformez les pages d'un fichier PDF en images JPG ou PNG jusqu'à 300 DPI. Téléchargez une image précise ou toutes les pages en ZIP.",
    keywords: ["pdf en jpg", "pdf en png", "convertir pdf en image", "extraire images pdf"],
    nextTools: ["jpg-en-pdf", "compresser-pdf"],
    steps: [
      "Chargez votre fichier PDF.",
      "Choisissez le format (JPG ou PNG) et la résolution (72, 150 ou 300 DPI).",
      "Téléchargez chaque page individuellement ou l'archive ZIP complète."
    ],
    benefits: [
      "Rendu haute fidélité jusqu'à 300 DPI.",
      "Prévisualisation de toutes les pages générées avant téléchargement.",
      "Téléchargement unitaire ou groupé en ZIP."
    ],
    faq: [
      { q: "Quelle résolution choisir ?", a: "150 DPI convient pour le web et les présentations, tandis que 300 DPI offre une netteté optimale pour l'impression." }
    ]
  },
  {
    slug: "pdf-en-word",
    name: "PDF en Word (.docx)",
    category: "convertir-de",
    accepts: "pdf",
    multiple: false,
    featured: true,
    short: "Convertissez un PDF en véritable document Microsoft Word (.docx) modifiable.",
    seoTitle: "Convertir PDF en Word (.docx) en ligne gratuitement",
    seoDescription: "Transformez vos fichiers PDF en documents Word (.docx) modifiables dans Word, LibreOffice ou Google Docs, sans inscription.",
    keywords: ["pdf en word", "convertir pdf en docx", "pdf vers word gratuit"],
    nextTools: ["pdf-en-markdown", "pdf-en-texte", "compresser-pdf"],
    steps: [
      "Déposez le document PDF à convertir.",
      "Choisissez le mode d'extraction : Texte structuré modifiable ou Pages illustrées fidèles.",
      "Téléchargez votre fichier .docx prêt à être édité."
    ],
    benefits: [
      "Génère un véritable fichier OpenXML .docx compatible Word et Google Docs.",
      "Option hybride permettant d'inclure l'aperçu des pages si le PDF est scanné.",
      "Confidentialité totale pour vos contrats et CV."
    ],
    faq: [
      { q: "Le fichier généré s'ouvre-t-il dans Microsoft Word ?", a: "Oui, OneClicPDF génère une archive .docx standard compatible Word, LibreOffice Writer et Google Docs." }
    ]
  },
  {
    slug: "pdf-en-excel",
    name: "PDF en Excel (.csv)",
    category: "convertir-de",
    accepts: "pdf",
    multiple: false,
    short: "Extrayez les lignes et colonnes de texte d'un PDF vers un tableau compatible Excel.",
    seoTitle: "Convertir PDF en Excel (CSV) — Extraire des tableaux PDF",
    seoDescription: "Extrayez les données structurées de vos PDF (factures, relevés, listes) vers un fichier CSV UTF-8 prêt pour Microsoft Excel.",
    keywords: ["pdf en excel", "pdf en csv", "extraire tableau pdf"],
    nextTools: ["pdf-en-word", "pdf-en-texte"],
    steps: [
      "Importez le PDF contenant des données ou tableaux.",
      "Visualisez immédiatement les lignes et colonnes détectées dans l'aperçu.",
      "Téléchargez le fichier CSV (séparateur point-virgule compatible Excel FR)."
    ],
    benefits: [
      "Détection intelligente par coordonnées X/Y des lignes et colonnes.",
      "Encodage UTF-8 avec BOM : les accents français s'affichent correctement dans Excel.",
      "Aperçu du tableau avant export."
    ],
    faq: [
      { q: "Pourquoi mes accents sont parfois cassés dans Excel ? Est-ce géré ?", a: "Oui, nous ajoutons automatiquement l'en-tête UTF-8 BOM et utilisons le séparateur « ; » adapté à Excel en français." }
    ]
  },
  {
    slug: "pdf-en-markdown",
    name: "PDF en Markdown",
    category: "convertir-de",
    accepts: "pdf",
    multiple: false,
    short: "Extrayez le contenu de votre PDF au format Markdown propre (.md).",
    seoTitle: "Convertir PDF en Markdown (.md) en ligne gratuitement",
    seoDescription: "Transformez vos documents PDF en fichiers Markdown structurés avec détection automatique des titres et sauts de page.",
    keywords: ["pdf en markdown", "pdf vers md", "extraire markdown pdf"],
    nextTools: ["markdown-en-pdf", "pdf-en-texte", "pdf-en-word"],
    steps: [
      "Sélectionnez votre document PDF.",
      "Relisez ou copiez le Markdown extrait directement depuis l'aperçu.",
      "Téléchargez le fichier .md."
    ],
    benefits: [
      "Détection automatique des titres selon la taille de police.",
      "Bouton Copier en 1 clic idéal pour Notion, Obsidian ou GitHub.",
      "Idéal pour alimenter vos bases de connaissances."
    ],
    faq: [
      { q: "Est-ce compatible avec Notion et Obsidian ?", a: "Oui, le fichier .md généré utilise une syntaxe Markdown standard immédiatement importable." }
    ]
  },
  {
    slug: "pdf-en-texte",
    name: "PDF en Texte (.txt)",
    category: "convertir-de",
    accepts: "pdf",
    multiple: false,
    short: "Récupérez rapidement tout le texte brut de votre PDF pour le copier ou l'enregistrer.",
    seoTitle: "Extraire le texte d'un PDF en ligne (.txt) gratuitement",
    seoDescription: "Extrayez tout le contenu textuel d'un PDF page par page et copiez-le en un clic ou téléchargez un fichier .txt.",
    keywords: ["pdf en texte", "extraire texte pdf", "pdf vers txt"],
    nextTools: ["pdf-en-markdown", "pdf-en-word"],
    steps: [
      "Déposez votre fichier PDF.",
      "Le texte est extrait instantanément page par page.",
      "Copiez le texte dans le presse-papier ou téléchargez le .txt."
    ],
    benefits: [
      "Extraction rapide même sur de longs documents.",
      "Compteur de mots et de caractères intégré.",
      "Copie directe en un clic."
    ],
    faq: [
      { q: "Puis-je copier uniquement une partie du texte extrait ?", a: "Oui, la zone d'aperçu vous permet de tout copier ou de sélectionner le passage voulu." }
    ]
  },
  {
    slug: "faire-pivoter-pdf",
    name: "Faire pivoter PDF",
    category: "modifier",
    accepts: "pdf",
    multiple: false,
    short: "Pivotez tout le document ou chaque page individuellement à 90°, 180° ou 270°.",
    seoTitle: "Faire pivoter un PDF en ligne gratuitement — Page par page",
    seoDescription: "Redressez des pages scannées à l'envers : pivotez l'ensemble du PDF ou ajustez chaque page individuellement avec aperçu visuel.",
    keywords: ["faire pivoter pdf", "tourner page pdf", "rotation pdf"],
    nextTools: ["compresser-pdf", "rogner-pdf", "organiser-pdf"],
    steps: [
      "Importez votre PDF mal orienté.",
      "Tournez toutes les pages d'un coup ou cliquez sur les flèches de rotation sous chaque page.",
      "Enregistrez le PDF définitivement redressé."
    ],
    benefits: [
      "Aperçu visuel en temps réel de l'orientation de chaque page.",
      "Rotation globale ou page par page.",
      "Enregistrement permanent dans le fichier PDF."
    ],
    faq: [
      { q: "La rotation est-elle sauvegardée définitivement ?", a: "Oui, contrairement à la simple vue d'un lecteur PDF, l'angle de chaque page est enregistré dans le fichier." }
    ]
  },
  {
    slug: "rogner-pdf",
    name: "Rogner PDF",
    category: "modifier",
    accepts: "pdf",
    multiple: false,
    short: "Supprimez les marges blanches ou recadrez vos pages avec cadre visuel en direct.",
    seoTitle: "Rogner un PDF en ligne gratuitement — Recadrage visuel précis",
    seoDescription: "Recadrez les marges d'un PDF ou isolez une zone précise avec aperçu en temps réel sur toutes les pages ou la page courante.",
    keywords: ["rogner pdf", "recadrer pdf", "couper marges pdf"],
    nextTools: ["compresser-pdf", "numeros-de-pages-pdf", "filigrane-pdf"],
    steps: [
      "Chargez votre document PDF.",
      "Ajustez les marges Haut, Bas, Gauche et Droite en voyant le cadre rouge sur l'aperçu.",
      "Appliquez le rognage à tout le document ou à une page précise."
    ],
    benefits: [
      "Aperçu visuel instantané de la zone conservée.",
      "Réglage au millimètre en pourcentage ou points.",
      "Idéal pour imprimer ou nettoyer des scans."
    ],
    faq: [
      { q: "Le rognage modifie-t-il toutes les pages ?", a: "Par défaut oui, mais vous pouvez choisir d'appliquer le recadrage uniquement à la page affichée." }
    ]
  },
  {
    slug: "numeros-de-pages-pdf",
    name: "Numéros de pages",
    category: "modifier",
    accepts: "pdf",
    multiple: false,
    short: "Ajoutez une pagination personnalisée avec aperçu en direct (6 positions).",
    seoTitle: "Ajouter des numéros de pages à un PDF gratuitement",
    seoDescription: "Numérotez vos pages PDF facilement : choix entre 6 positions, formats personnalisés (Page 1/10, 1, - 1 -), police et page de départ.",
    keywords: ["numéros de pages pdf", "paginer pdf", "numéroter pdf"],
    nextTools: ["filigrane-pdf", "compresser-pdf", "signer-pdf"],
    steps: [
      "Déposez votre PDF à paginer.",
      "Choisissez la position, le format, la couleur et la page de départ tout en vérifiant l'aperçu.",
      "Téléchargez votre PDF numéroté."
    ],
    benefits: [
      "6 emplacements disponibles (haut/bas × gauche/centre/droite).",
      "Possibilité d'ignorer la page de couverture (commencer à la page 2).",
      "Aperçu en temps réel sur votre première page."
    ],
    faq: [
      { q: "Puis-je ne pas numéroter la page de garde ?", a: "Oui, réglez simplement « Ignorer les premières pages » sur 1 pour commencer la pagination en page 2." }
    ]
  },
  {
    slug: "filigrane-pdf",
    name: "Filigrane PDF",
    category: "modifier",
    accepts: "pdf",
    multiple: false,
    short: "Protégez vos documents avec un filigrane texte ou logo en mosaïque ou centré.",
    seoTitle: "Ajouter un filigrane à un PDF gratuitement (Texte ou Image)",
    seoDescription: "Insérez un filigrane texte (« CONFIDENTIEL ») ou votre logo image sur un PDF avec réglage de l'opacité, angle, couleur et mode mosaïque.",
    keywords: ["filigrane pdf", "watermark pdf", "tampon confidentiel pdf"],
    nextTools: ["compresser-pdf", "signer-pdf", "modifier-metadata"],
    steps: [
      "Importez votre document PDF.",
      "Saisissez un texte ou chargez un logo PNG/JPG, puis réglez opacité, angle, couleur et mode mosaïque.",
      "Vérifiez l'aperçu en direct et téléchargez le PDF protégé."
    ],
    benefits: [
      "Support du filigrane texte ET image/logo transparent.",
      "Mode mosaïque pour couvrir toute la page contre la copie.",
      "Aperçu visuel en temps réel avant export."
    ],
    faq: [
      { q: "Puis-je mettre un filigrane en diagonale sur toute la page ?", a: "Oui, activez le mode « Mosaïque » ou réglez l'angle à 45° au centre de la page." }
    ]
  },
  {
    slug: "signer-pdf",
    name: "Signer PDF",
    category: "modifier",
    accepts: "pdf",
    multiple: false,
    featured: true,
    short: "Dessinez, tapez ou importez votre signature et placez-la visuellement sur la page.",
    seoTitle: "Signer un PDF en ligne gratuitement — Signature manuscrite visuelle",
    seoDescription: "Signez vos contrats et formulaires PDF sans imprimer : dessinez à la souris ou au doigt, tapez ou importez votre signature et placez-la sur la page.",
    keywords: ["signer pdf", "signature électronique pdf", "signer document en ligne"],
    nextTools: ["pdf-en-pdfa", "compresser-pdf", "modifier-metadata"],
    steps: [
      "Chargez le contrat ou document PDF à signer.",
      "Créez votre signature (dessin à la main, texte calligraphié ou image PNG) puis cliquez sur la page pour la positionner.",
      "Ajustez la taille et téléchargez le PDF signé."
    ],
    benefits: [
      "Placement visuel exact par clic et curseurs de taille sur la vraie page.",
      "Trois modes de création : dessin, calligraphie ou image.",
      "Possibilité de signer sur n'importe quelle page ou sur toutes les pages."
    ],
    faq: [
      { q: "Ma signature est-elle envoyée sur un serveur ?", a: "Jamais. Votre signature est dessinée et incrustée localement dans votre navigateur." }
    ]
  },
  {
    slug: "modifier-pdf",
    name: "Modifier & Annoter PDF",
    category: "modifier",
    accepts: "pdf",
    multiple: false,
    short: "Ajoutez du texte, des tampons (APPROUVÉ, CONFIDENTIEL) et des surlignages visuels.",
    seoTitle: "Modifier et annoter un PDF en ligne gratuitement",
    seoDescription: "Ajoutez facilement du texte, des tampons professionnels et des zones de surlignage directement sur les pages de votre PDF.",
    keywords: ["modifier pdf", "annoter pdf", "ajouter texte pdf", "éditer pdf gratuit"],
    nextTools: ["signer-pdf", "compresser-pdf", "pdf-en-pdfa"],
    steps: [
      "Ouvrez votre document PDF dans l'éditeur visuel.",
      "Ajoutez des annotations texte, tampons ou cadres colorés à l'endroit choisi sur la page.",
      "Enregistrez le PDF modifié en un clic."
    ],
    benefits: [
      "Visualisation instantanée de vos ajouts sur la page.",
      "Plusieurs couleurs, tailles de texte et tampons prêts à l'emploi.",
      "Modifications multiples sur différentes pages avant export."
    ],
    faq: [
      { q: "Puis-je ajouter plusieurs annotations sur différentes pages ?", a: "Oui, naviguez d'une page à l'autre, placez vos éléments et exportez l'ensemble en une fois." }
    ]
  },
  {
    slug: "censurer-pdf",
    name: "Censurer PDF",
    category: "securite",
    accepts: "pdf",
    multiple: false,
    short: "Masquez définitivement des zones sensibles avec destruction irréversible du texte.",
    seoTitle: "Censurer et masquer un PDF définitivement en ligne",
    seoDescription: "Cachez des informations confidentielles (IBAN, adresse, nom) sur un PDF de façon irréversible en aplatissant les pages censurées.",
    keywords: ["censurer pdf", "masquer texte pdf", "biffer pdf", "noircir pdf"],
    nextTools: ["compresser-pdf", "modifier-metadata", "signer-pdf"],
    steps: [
      "Importez le PDF contenant des informations sensibles.",
      "Tracez des rectangles de censure noirs directement sur les éléments à masquer.",
      "Exportez : les pages censurées sont aplaties en image haute netteté pour empêcher tout copier-coller caché."
    ],
    benefits: [
      "Vraie censure sécurisée : impossible de sélectionner ou extraire le texte sous le rectangle noir.",
      "Seules les pages contenant une censure sont aplaties pour préserver le reste du document.",
      "Traitement 100 % local."
    ],
    faq: [
      { q: "Le texte caché peut-il encore être copié sous la barre noire ?", a: "Non ! OneClicPDF rasterise à haute résolution les pages censurées afin de détruire définitivement les données textuelles masquées." }
    ]
  },
  {
    slug: "comparer-pdf",
    name: "Comparer deux PDF",
    category: "securite",
    accepts: "dual-pdf",
    multiple: false,
    short: "Comparez 2 versions d'un PDF côte à côte avec détection visuelle et diff texte.",
    seoTitle: "Comparer deux fichiers PDF en ligne — Différences visuelles et texte",
    seoDescription: "Identifiez instantanément les modifications entre deux versions d'un contrat ou rapport PDF grâce à la comparaison visuelle et textuelle.",
    keywords: ["comparer pdf", "diff pdf", "différences entre deux pdf"],
    nextTools: ["signer-pdf", "modifier-metadata"],
    steps: [
      "Chargez le Document A (original) et le Document B (nouvelle version).",
      "Naviguez page par page pour voir l'affichage côte à côte, le calque de différence visuelle ou la comparaison de texte.",
      "Repérez en quelques secondes chaque ajout ou suppression."
    ],
    benefits: [
      "Triple vue : Côte à côte, Calque de différence pixel (en rouge) et Diff texte.",
      "Idéal pour relire des avenants de contrat ou maquettes.",
      "Aucune donnée transmise à un tiers."
    ],
    faq: [
      { q: "Comment fonctionne le mode différence visuelle ?", a: "Il superpose les rendus des deux pages et met en évidence en rouge vif chaque pixel modifié." }
    ]
  },
  {
    slug: "modifier-metadata",
    name: "Métadonnées & Confidentialité",
    category: "securite",
    accepts: "pdf",
    multiple: false,
    short: "Lisez, modifiez ou effacez totalement les métadonnées cachées (auteur, logiciel).",
    seoTitle: "Modifier ou supprimer les métadonnées d'un PDF gratuitement",
    seoDescription: "Consultez, éditez ou supprimez en un clic les informations cachées d'un PDF (Titre, Auteur, Sujet, Mots-clés, Logiciel créateur).",
    keywords: ["métadonnées pdf", "supprimer auteur pdf", "modifier titre pdf"],
    nextTools: ["compresser-pdf", "pdf-en-pdfa"],
    steps: [
      "Importez votre PDF : ses métadonnées actuelles sont lues et affichées automatiquement.",
      "Modifiez les champs souhaités ou cliquez sur « Tout effacer (Confidentialité) ».",
      "Téléchargez le PDF mis à jour."
    ],
    benefits: [
      "Lecture automatique des champs existants dès le dépôt du fichier.",
      "Bouton « Nettoyage complet » pour anonymiser un document en 1 clic.",
      "Utile pour le SEO des PDF et la protection de la vie privée."
    ],
    faq: [
      { q: "Quelles traces sont supprimées avec le bouton Tout effacer ?", a: "Le titre, l'auteur, le sujet, les mots-clés, le créateur et le nom du logiciel producteur sont réinitialisés." }
    ]
  },
  {
    slug: "studio-workflow",
    name: "Studio Workflow (1 clic)",
    category: "studio",
    accepts: "pdf",
    multiple: true,
    featured: true,
    short: "Enchaînez Fusion, Rotation, Filigrane, Numéros et Compression en 1 seul clic.",
    seoTitle: "Studio Workflow PDF — Automatisez plusieurs actions en 1 clic",
    seoDescription: "Exclusif OneClicPDF : fusionnez, pivotez, ajoutez un filigrane, numérotez et compressez vos PDF en une seule opération sans téléchargements intermédiaires.",
    keywords: ["workflow pdf", "automatiser pdf", "fusionner et compresser pdf"],
    nextTools: ["signer-pdf", "modifier-metadata"],
    steps: [
      "Importez un ou plusieurs fichiers PDF.",
      "Choisissez un modèle prêt à l'emploi (Dossier Candidature, Facture Pro, Contrat) ou activez les étapes voulues.",
      "Exécutez tout le pipeline en une seule fois et téléchargez le PDF final."
    ],
    benefits: [
      "Enchaîne plusieurs étapes en une seule opération sans téléchargements intermédiaires.",
      "Modèles préconfigurés en un clic.",
      "Compression finale automatique intégrée."
    ],
    faq: [
      { q: "Quel est l'avantage du Studio Workflow ?", a: "Il combine jusqu'à 5 traitements successifs en une seule passe locale, sans avoir à ré-importer votre fichier à chaque étape." }
    ]
  }
];

export function getToolBySlug(slug) {
  return TOOLS.find((tool) => tool.slug === slug) || null;
}