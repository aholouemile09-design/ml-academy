"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import LecteurPdf from "@/components/LecteurPdf";
import { useUserProgress } from "@/lib/userProgress";
import { lireLivre } from "@/lib/livresLocaux";

export default function PageMonLivre() {
  const { id } = useParams();
  const { user, ready } = useUserProgress() || {};
  const [etat, setEtat] = useState({ statut: "chargement" });

  useEffect(() => {
    if (!ready) return;
    let url;
    let annule = false;
    (user ? lireLivre(user.id, id) : Promise.resolve())
      .then((livre) => {
        if (annule) return;
        if (!livre) return setEtat({ statut: "introuvable" });
        url = URL.createObjectURL(livre.contenu);
        setEtat({ statut: "pret", titre: livre.titre, url });
      })
      .catch(() => !annule && setEtat({ statut: "erreur" }));
    return () => {
      annule = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, user, ready]);

  if (etat.statut === "pret") return <LecteurPdf src={etat.url} titre={etat.titre} nomFichier={`${etat.titre}.pdf`} />;

  return (
    <div className="max-w-md mx-auto px-6 py-20 text-center text-slate-400" role="status">
      {etat.statut === "chargement" ? (
        "Ouverture du livre…"
      ) : (
        <>
          <h1 className="text-xl font-bold text-white mb-2">
            {etat.statut === "erreur" ? "Le livre ne s'ouvre pas" : "Livre introuvable"}
          </h1>
          <p className="mb-6">
            {etat.statut === "erreur"
              ? "Le navigateur n'a pas pu lire le fichier. Recharge la page ; si rien ne change, retire le livre et ajoute-le à nouveau."
              : "Il n'est pas enregistré sur ce navigateur pour ton compte. Les livres personnels restent sur l'appareil où ils ont été ajoutés."}
          </p>
          <Link href="/bibliotheque" className="btn-primary">Retour à la bibliothèque</Link>
        </>
      )}
    </div>
  );
}
