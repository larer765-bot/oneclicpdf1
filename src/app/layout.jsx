import "./globals.css";
import Script from "next/script";
import { PdfTransferProvider } from "@/context/PdfTransferContext";
import { AuthProvider } from "@/context/AuthContext";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import CookieConsent from "@/components/CookieConsent";
import InstallPrompt from "@/components/InstallPrompt";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://oneclicpdf.com";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "OneClicPDF — Outils PDF gratuits, simples et privés",
    template: "%s | OneClicPDF"
  },
  description:
    "Fusionnez, divisez, compressez, signez, censurez et convertissez vos PDF gratuitement sans envoyer aucun fichier sur Internet. Traitement 100 % local.",
  applicationName: "OneClicPDF",
  generator: "Next.js",
  keywords: [
    "PDF",
    "fusionner PDF",
    "diviser PDF",
    "compresser PDF",
    "signer PDF",
    "convertir PDF en Word",
    "censurer PDF",
    "OneClicPDF"
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    title: "OneClicPDF — Outils PDF gratuits et 100 % privés",
    description:
      "25 outils PDF directement dans votre navigateur : confidentialité native, gratuit et sans inscription obligatoire.",
    siteName: "OneClicPDF"
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <Script id="google-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              wait_for_update: 500
            });
          `}
        </Script>
        <Script
          async
          crossOrigin="anonymous"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5580556994955780"
          strategy="afterInteractive"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <AuthProvider>
          <PdfTransferProvider>
            <SiteHeader />
            <div className="flex-1">{children}</div>
            <SiteFooter />
            <InstallPrompt />
            <CookieConsent />
          </PdfTransferProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
