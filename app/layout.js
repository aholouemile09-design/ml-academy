import "./globals.css";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import Navbar from "@/components/Navbar";
import { UserProgressProvider } from "@/lib/userProgress";
import { ThemeProvider } from "@/lib/theme";
import LegacyImportPrompt from "@/components/LegacyImportPrompt";
import StudyTimer from "@/components/StudyTimer";

// Téléchargées au build et servies par le site : aucun appel à Google ensuite.
const police = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--police" });
const policeCode = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--police-code", preload: false });

const SITE_URL = "https://codegraft.oltavia.ca";
const TITLE = "CodeGraft Academy | Machine learning, web et gestion de projet";
const DESCRIPTION =
  "École en ligne de machine learning, data science et développement web full stack, avec tuteur AI personnel : parcours structuré, quiz, projets et suivi de progression.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "CodeGraft Academy",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

// Script injecté AVANT le premier rendu — évite le flash de mauvais thème
const themeScript = `
(function() {
  try {
    var t = localStorage.getItem('ml-academy-theme') || 'light';
    document.documentElement.classList.add(t);
  } catch(e) {
    document.documentElement.classList.add('light');
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${police.variable} ${policeCode.variable} font-sans`}>
        <ThemeProvider>
          <UserProgressProvider>
            <Navbar />
            <LegacyImportPrompt />
            <main className="min-h-[calc(100vh-4rem)]">{children}</main>
            <StudyTimer />
            <footer className="border-t border-ink-700 py-8 text-center text-sm text-slate-500">
              <p>
                CodeGraft Academy : le machine learning, le web et la gestion de projet, leçon après leçon.
              </p>
              <nav className="mt-3 flex justify-center gap-4">
                <a href="/mentions-legales" className="hover:text-slate-300 underline">
                  Mentions légales
                </a>
                <a href="/confidentialite" className="hover:text-slate-300 underline">
                  Confidentialité
                </a>
              </nav>
            </footer>
          </UserProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
