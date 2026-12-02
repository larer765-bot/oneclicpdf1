# OneClicPDF

Application web Next.js pour traiter des fichiers PDF dans le navigateur. Les comptes utilisateurs sont gérés par Supabase.

## Développement local

```bash
git clone https://github.com/larer765-bot/oneclicpdf.git
cd oneclicpdf
npm install
Copy-Item .env.example .env.local
npm run dev
```

Renseignez les variables d'environnement nécessaires dans `.env.local` avant de tester les comptes.

## Déploiement sur Vercel

1. Créez un projet Supabase et récupérez son URL ainsi que sa clé publique `anon`/`publishable` dans **Project Settings → API**.
2. Importez le dépôt GitHub dans Vercel. Vercel détecte Next.js automatiquement; utilisez `npm run build` comme commande de build.
3. Ajoutez ces variables dans **Vercel → Project → Settings → Environment Variables** pour Production et Preview :
   - `NEXT_PUBLIC_SITE_URL` : URL publique de production, par exemple `https://oneclicpdf.com`.
   - `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique `anon`/`publishable` du projet.
   - `NEXT_PUBLIC_ADSENSE_SLOT` : facultatif, si un emplacement AdSense est configuré.
4. Dans Supabase, ouvrez **Authentication → URL Configuration** :
   - définissez **Site URL** sur l'URL de production;
   - ajoutez l'URL de production et les URL Vercel Preview utilisées aux **Redirect URLs**. Le lien de confirmation d'inscription revient sur `/connexion`.
5. Activez la confirmation d'adresse e-mail et configurez un SMTP de production si vous envoyez des inscriptions à de vrais utilisateurs. Vérifiez le modèle d'e-mail de confirmation Supabase.
6. Déployez puis testez une inscription avec une adresse de test, la réception du courriel, la confirmation et la connexion.

La clé Supabase publique est destinée au navigateur : protégez l'accès aux données avec les politiques RLS de Supabase. Ne mettez jamais une clé `service_role` dans une variable `NEXT_PUBLIC_*` ni dans le dépôt. `OPENROUTER_API_KEY` n'est pas nécessaire au site PDF ou à l'authentification.

## Installation PWA

Le manifeste et les icônes sont servis par Next.js. Le bandeau d'installation apparaît après le chargement lorsqu'une installation peut être proposée; sur iPhone/iPad, il indique la procédure **Partager → Sur l'écran d'accueil**. Le navigateur exige une action de l'utilisateur pour ouvrir son dialogue natif. Il faut visiter le site en HTTPS (fourni par Vercel) pour installer l'application.
