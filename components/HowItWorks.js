const ETAPES = [
  { titre: "Crée ton compte", texte: "Ta progression, tes notes et ton temps d'étude te suivent sur tous tes appareils." },
  { titre: "Ouvre un module", texte: "Il commence par ses objectifs, ses prérequis et ses lectures de référence." },
  { titre: "Valide par le quiz", texte: "Un quiz corrigé par module. On n'avance que sur des bases solides." },
  { titre: "Rends le problem set", texte: "Une évaluation pratique notée sur 100, ancrée dans un cas réel : scoring crédit, détection de fraude, prévision retail." },
  { titre: "Obtiens ton certificat", texte: "Partageable sur LinkedIn, adossé à des projets publics sur ton GitHub." },
];

export default function HowItWorks() {
  return (
    <ol className="max-w-3xl">
      {ETAPES.map((e, i) => (
        <li key={e.titre} className="grid grid-cols-[1.75rem_minmax(0,1fr)] sm:grid-cols-[1.75rem_14rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-4 border-t border-ink-700">
          <span className="tabular-nums text-slate-500">{i + 1}</span>
          <h3 className="font-semibold text-white">{e.titre}</h3>
          <p className="col-start-2 sm:col-start-3 text-slate-400">{e.texte}</p>
        </li>
      ))}
    </ol>
  );
}
