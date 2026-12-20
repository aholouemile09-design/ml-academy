"use client";

import { useRef, useState } from "react";
import Icone from "@/components/Icone";

/**
 * Bande qui défile en boucle : la liste est rendue deux fois, et la piste glisse
 * d'exactement une copie. S'arrête au survol, au focus clavier et avec le
 * bouton. Si le système demande moins d'animations, c'est une liste fixe que
 * l'on fait défiler soi-même (voir .defile-* dans globals.css).
 */
export default function Defilement({ titre, duree, children }) {
  const [pause, setPause] = useState(false);
  const fenetre = useRef(null);
  const recaler = () => {
    if (fenetre.current) fenetre.current.scrollLeft = 0;
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 mb-3">
        <h2 id="titre-actualites" className="font-semibold text-white">{titre}</h2>
        <button
          type="button"
          onClick={() => {
            if (pause) recaler();
            setPause(!pause);
          }}
          className="defile-bouton inline-flex items-center gap-2 min-h-[44px] px-3 -mr-3 text-sm text-slate-400 hover:text-white"
        >
          <Icone nom={pause ? "lecture" : "pause"} className="text-base" />
          {pause ? "Reprendre" : "Mettre en pause"}
        </button>
      </div>
      <div
        ref={fenetre}
        className="defile-fenetre"
        data-pause={pause || undefined}
        // Tabuler vers un lien hors champ fait défiler la fenêtre : on la
        // recale en sortant, sinon la boucle laisserait un vide.
        onBlur={(e) => !pause && !e.currentTarget.contains(e.relatedTarget) && recaler()}
      >
        <div className="defile-piste" style={{ "--duree-defile": `${duree}s` }}>
          <ul>{children}</ul>
          <ul aria-hidden="true" inert="">{children}</ul>
        </div>
      </div>
    </>
  );
}
