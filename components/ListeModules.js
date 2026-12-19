import Link from "next/link";
import Icone from "@/components/Icone";
import { dureeModule } from "@/lib/planGenerator";

/**
 * Les modules d'un parcours, dans l'ordre où on les suit. Un trait par leçon :
 * plein quand elle est terminée. Commun aux trois parcours.
 */
export default function ListeModules({ modules, base, niveaux, progress }) {
  const faites = new Set(progress?.completedLessons || []);
  const nbFaites = (m) => m.lessons.filter((l) => faites.has(l.id)).length;
  const rangEnCours = modules.some(nbFaites) ? modules.findIndex((m) => nbFaites(m) < m.lessons.length) : -1;
  const enCours = modules[rangEnCours];

  return (
    <div>
      {enCours && (
        <div className="mb-6 p-4 rounded-lg bg-ink-800 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-semibold text-white">{enCours.title}</p>
            <p className="text-sm text-slate-400">
              Module {rangEnCours + 1}, {nbFaites(enCours)} sur {enCours.lessons.length} leçons terminées
            </p>
          </div>
          <Link href={`${base}/${enCours.id}`} className="btn-primary">Reprendre</Link>
        </div>
      )}

      <ol className="border-b border-ink-700">
        {modules.map((m, i) => {
          const n = nbFaites(m);
          const quiz = progress?.quizScores?.[m.id];
          return (
            <li key={m.id} className="border-t border-ink-700">
              <Link
                href={`${base}/${m.id}`}
                className="group -mx-3 px-3 py-4 rounded-lg grid grid-cols-[1.75rem_minmax(0,1fr)] sm:grid-cols-[1.75rem_minmax(0,1fr)_8rem] gap-x-3 gap-y-2 hover:bg-ink-800"
              >
                <span className="tabular-nums text-slate-500">
                  {n === m.lessons.length ? <Icone nom="coche" className="text-accent-light" /> : i + 1}
                </span>
                <div>
                  <h2 className="font-semibold text-white group-hover:underline underline-offset-4">{m.title}</h2>
                  <p className="mt-1 text-sm text-slate-400 line-clamp-2 max-w-prose">{m.description}</p>
                  <div className="mt-3 flex gap-1" aria-hidden="true">
                    {m.lessons.map((l) => (
                      <span key={l.id} className={`h-1 w-7 ${faites.has(l.id) ? "bg-accent" : "bg-ink-700"}`} />
                    ))}
                  </div>
                </div>
                <div className="col-start-2 sm:col-start-3 flex flex-wrap gap-x-3 sm:block sm:text-right text-sm text-slate-500 tabular-nums">
                  <p>{dureeModule(m)}</p>
                  <p>{niveaux[m.level].label}</p>
                  <p>{n} sur {m.lessons.length} leçons</p>
                  {quiz && <p>Quiz {quiz.score}/{quiz.total}</p>}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
