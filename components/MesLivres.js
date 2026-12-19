"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useUserProgress } from "@/lib/userProgress";
import { ajouterLivre, listerLivres, renommerLivre, retirerLivre } from "@/lib/livresLocaux";

const enMo = (octets) => `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;

export default function MesLivres() {
  const { user, ready } = useUserProgress() || {};
  const compte = user?.id;
  const [livres, setLivres] = useState(null);
  const [erreur, setErreur] = useState("");
  const [ajout, setAjout] = useState(false);
  const [edite, setEdite] = useState(null);

  const recharger = useCallback(async () => {
    try {
      setLivres(await listerLivres(compte));
    } catch {
      setLivres([]);
      setErreur("Ce navigateur bloque l'enregistrement local. Quitte la navigation privée, puis recharge la page.");
    }
  }, [compte]);

  useEffect(() => {
    if (compte) recharger();
  }, [compte, recharger]);

  const ajouter = async (e) => {
    const fichiers = [...e.target.files];
    e.target.value = "";
    if (!fichiers.length) return;
    setErreur("");
    setAjout(true);
    const refus = [];
    for (const f of fichiers) {
      try {
        await ajouterLivre(compte, f);
      } catch (err) {
        refus.push(err.message);
      }
    }
    setAjout(false);
    setErreur(refus.join(" "));
    recharger();
  };

  const retirer = async (livre) => {
    if (!window.confirm(`Retirer « ${livre.titre} » de ce navigateur ? Ton fichier d'origine n'est pas touché.`)) return;
    await retirerLivre(compte, livre.id);
    recharger();
  };

  const renommer = async (e) => {
    e.preventDefault();
    await renommerLivre(compte, edite, new FormData(e.target).get("titre"));
    setEdite(null);
    recharger();
  };

  if (ready && !user) {
    return (
      <p className="text-slate-400">
        <Link href="/connexion" className="text-accent-light underline">Connecte-toi</Link> pour ajouter tes propres PDF et les lire ici.
      </p>
    );
  }

  if (!livres) return <div className="h-32 rounded-lg bg-ink-800" role="status" aria-label="Chargement de tes livres" />;

  const bouton = (
    <label className={`btn-secondary cursor-pointer focus-within:ring-2 focus-within:ring-accent ${ajout ? "opacity-60 pointer-events-none" : ""}`}>
      {ajout ? "Ajout en cours…" : "Ajouter des PDF"}
      <input type="file" accept="application/pdf,.pdf" multiple className="sr-only" onChange={ajouter} disabled={ajout} />
    </label>
  );

  return (
    <div>
      {erreur && <p role="alert" className="mb-4 text-sm text-rose-400">{erreur}</p>}
      {livres.length === 0 ? (
        <div className="rounded-lg border border-dashed border-ink-600 p-6 sm:p-8">
          <p className="text-white font-semibold mb-1">Aucun livre pour l'instant</p>
          <p className="text-slate-400 mb-5 max-w-prose">
            Choisis les PDF de tes livres sur ton ordinateur. Tu peux en sélectionner plusieurs d'un coup.
          </p>
          {bouton}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-ink-700 border-y border-ink-700 mb-5">
            {livres.map((l) => (
              <li key={l.id} className="py-3 flex items-center gap-x-5 gap-y-2 flex-wrap">
                {edite === l.id ? (
                  <form onSubmit={renommer} className="flex-1 flex gap-3 min-w-[16rem]">
                    <input
                      name="titre" defaultValue={l.titre} required maxLength={200} autoFocus aria-label="Titre du livre"
                      className="flex-1 min-w-0 bg-ink-900 border border-ink-600 rounded-md px-3 py-1.5 text-white"
                    />
                    <button type="submit" className="text-sm text-accent-light hover:underline">Enregistrer</button>
                    <button type="button" onClick={() => setEdite(null)} className="text-sm text-slate-500 hover:underline">Annuler</button>
                  </form>
                ) : (
                  <>
                    <Link href={`/bibliotheque/mes-livres/${l.id}`} className="flex-1 min-w-[14rem] font-semibold text-white hover:text-accent-light break-words">
                      {l.titre}
                    </Link>
                    <span className="text-sm text-slate-500 tabular-nums">{enMo(l.taille)}</span>
                    <button onClick={() => setEdite(l.id)} className="text-sm text-slate-500 hover:text-white hover:underline">Renommer</button>
                    <button onClick={() => retirer(l)} className="text-sm text-slate-500 hover:text-rose-400 hover:underline">Retirer</button>
                  </>
                )}
              </li>
            ))}
          </ul>
          {bouton}
        </>
      )}
    </div>
  );
}
