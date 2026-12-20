import Defilement from "@/components/Defilement";
import { actualitesDuJour } from "@/lib/actualites";
import { reperesDuJour } from "@/lib/reperes";

const enDate = new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "long", timeZone: "America/Edmonton" });

function Article({ a }) {
  return (
    <li className="w-64 sm:w-72 flex flex-col">
      <p className="text-sm text-accent-light">{a.domaine}</p>
      <a
        href={a.lien} target="_blank" rel="noopener noreferrer" hrefLang={a.langue} lang={a.langue}
        className="mt-1 text-lg font-semibold text-white leading-snug hover:underline underline-offset-4 line-clamp-4"
      >
        {a.titre}
      </a>
      <p className="mt-auto pt-2 text-sm text-slate-500">
        {a.nom}, {enDate.format(a.date)}{a.langue === "en" && ", en anglais"}
      </p>
    </li>
  );
}

function Repere({ r }) {
  return (
    <li className="flex gap-4">
      <img src={r.image} alt={r.legende} width={r.l} height={r.h} loading="lazy" className="h-full w-auto max-w-none rounded-md" />
      <div className="w-48 flex flex-col">
        <p className="text-lg font-semibold text-white leading-snug [text-wrap:balance]">{r.phrase}</p>
        <p className="mt-2 text-sm text-slate-400">{r.legende}</p>
        <a href={r.source} target="_blank" rel="noopener noreferrer" className="mt-auto text-xs text-slate-500 hover:underline">
          {r.credit}
        </a>
      </div>
    </li>
  );
}

export default async function BandeauActualites() {
  const articles = await actualitesDuJour();
  const reperes = reperesDuJour();
  // Une image tous les trois articles ; sans article, les images restent.
  const suite = reperes.flatMap((r, i) => [
    ...articles.slice(i * 3, i * 3 + 3).map((a) => <Article key={a.lien} a={a} />),
    <Repere key={r.id} r={r} />,
  ]);

  return (
    <section aria-labelledby="titre-actualites" className="border-b border-ink-700 py-6">
      <Defilement titre={articles.length ? "À lire aujourd'hui" : "Les repères du jour"} duree={suite.length * 9}>
        {suite}
      </Defilement>
      {!articles.length && (
        <p className="max-w-7xl mx-auto px-4 sm:px-6 mt-4 text-sm text-slate-500">
          Les actualités n'ont pas pu être chargées. Elles reviennent dès que les sources répondent.
        </p>
      )}
    </section>
  );
}
