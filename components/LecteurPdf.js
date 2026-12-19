"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Lecteur plein écran, fondé sur la visionneuse PDF du navigateur : recherche,
 * sommaire, zoom et impression y sont déjà.
 *
 * ponytail: pas de reprise à la dernière page lue, la visionneuse native ne la
 * communique pas. Il faudrait pdf.js (environ 400 Ko compressés).
 */
export default function LecteurPdf({ src, titre, auteur, nomFichier }) {
  // Les navigateurs mobiles n'affichent pas de PDF dans une page : on leur
  // propose de l'ouvrir dans l'application du téléphone.
  const [integre, setIntegre] = useState(null);
  useEffect(() => setIntegre(navigator.pdfViewerEnabled !== false), []);

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)]">
      <div className="flex items-center gap-x-4 gap-y-1 flex-wrap px-4 sm:px-6 py-3 border-b border-ink-700">
        <Link href="/bibliotheque" className="text-sm text-accent-light hover:underline">Bibliothèque</Link>
        <h1 className="text-base font-semibold text-white truncate min-w-0 flex-1">
          {titre}
          {auteur && <span className="font-normal text-slate-500">, {auteur}</span>}
        </h1>
        <a href={src} target="_blank" rel="noopener" className="text-sm text-accent-light hover:underline">
          Ouvrir dans un onglet
        </a>
        <a href={src} download={nomFichier} className="text-sm text-accent-light hover:underline">
          Télécharger
        </a>
      </div>
      {integre ? (
        <iframe src={src} title={titre} className="flex-1 w-full border-0 bg-ink-800" />
      ) : (
        <div className="flex-1 bg-ink-800 flex flex-col items-center justify-center gap-4 px-6 text-center">
          {integre === false && (
            <>
              <p className="text-slate-400 max-w-sm">
                Ce navigateur n'affiche pas les PDF dans la page. Le livre s'ouvre dans le lecteur de ton appareil.
              </p>
              <a href={src} target="_blank" rel="noopener" className="btn-primary">Ouvrir le livre</a>
            </>
          )}
        </div>
      )}
    </div>
  );
}
