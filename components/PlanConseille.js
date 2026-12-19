/**
 * Proposition de parcours rédigée pour UN apprenant et rangée dans son compte
 * (`study_plan.proposition`, donc sous RLS) : sans elle, rien ne s'affiche.
 * Les durées sont en semaines ou en mois, jamais en dates : c'est le critère
 * « prêt quand » qui fait passer à l'étape suivante, pas le calendrier.
 */
export default function PlanConseille({ proposition }) {
  if (!Array.isArray(proposition?.etapes) || proposition.etapes.length === 0) return null;
  const { duree, fourchette, rythme, etapes, reperes = [], ensuite = [], conseil } = proposition;

  return (
    <section className="card p-6 mb-6" aria-labelledby="plan-conseille">
      <h2 id="plan-conseille" className="text-xl font-bold text-white">Mon parcours conseillé</h2>
      <p className="mt-3 text-2xl font-semibold text-white">{duree}</p>
      <p className="mt-1 text-sm text-slate-400">{fourchette}</p>
      <p className="mt-3 text-sm text-slate-300">{rythme}</p>

      {reperes.length > 0 && (
        <dl className="mt-6 divide-y divide-ink-700 border-y border-ink-700">
          {reperes.map((r) => (
            <div key={r.titre} className="py-3 sm:flex sm:gap-4">
              <dt className="text-sm font-semibold text-white sm:w-40 shrink-0">{r.quand}</dt>
              <dd className="text-sm text-slate-300">{r.titre}</dd>
            </div>
          ))}
        </dl>
      )}

      <h3 className="mt-8 mb-2 font-semibold text-white">Les étapes</h3>
      <ol className="divide-y divide-ink-700">
        {etapes.map((e, i) => (
          <li key={e.titre}>
            <details open={i === 0} className="py-3">
              <summary className="cursor-pointer text-sm text-white">
                <span className="font-semibold">{i + 1}. {e.titre}</span>
                <span className="block pl-4 text-slate-400">{e.duree}</span>
              </summary>
              <p className="mt-3 pl-4 text-sm text-slate-300">{e.contenu}</p>
              <p className="mt-2 pl-4 text-sm text-slate-300">
                <span className="font-semibold text-white">Tu es prêt quand : </span>{e.pret}
              </p>
            </details>
          </li>
        ))}
      </ol>

      {ensuite.length > 0 && (
        <>
          <h3 className="mt-8 mb-2 font-semibold text-white">Ensuite, si tu le souhaites</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            {ensuite.map((e) => (
              <li key={e.titre}><span className="font-semibold text-white">{e.titre}</span> : {e.duree}</li>
            ))}
          </ul>
        </>
      )}

      {conseil && <p className="mt-6 text-sm text-slate-400">{conseil}</p>}
    </section>
  );
}
