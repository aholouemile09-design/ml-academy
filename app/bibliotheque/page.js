import Link from "next/link";
import MesLivres from "@/components/MesLivres";
import { LIVRES, livresCites } from "@/lib/livres";

export const metadata = {
  title: "Bibliothèque | CodeGraft Academy",
  description: "Les livres de référence des formations : six à lire directement sur le site, les autres chez leur auteur ou leur éditeur.",
};

function Section({ titre, intro, children }) {
  return (
    <section className="mt-14">
      <h2 className="text-xl font-bold text-white">{titre}</h2>
      <p className="text-slate-400 mt-1 mb-5 max-w-prose">{intro}</p>
      {children}
    </section>
  );
}

function ListeLiens({ livres }) {
  return (
    <ul className="divide-y divide-ink-700 border-y border-ink-700">
      {livres.map((b) => (
        <li key={b.title} className="py-4 grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-8 gap-y-1">
          <div>
            <a href={b.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:text-accent-light hover:underline">
              {b.title}
            </a>
            <p className="text-sm text-slate-500">{b.author}</p>
          </div>
          <p className="text-sm text-slate-400">{b.why}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Bibliotheque() {
  const cites = livresCites();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold text-white">Bibliothèque</h1>
      <p className="text-slate-400 mt-2 max-w-prose">
        Les livres sur lesquels s'appuient les formations. Les uns se lisent ici, les autres chez leur auteur.
      </p>

      <ul className="mt-10 grid sm:grid-cols-2 gap-x-10 border-t border-ink-700">
        {LIVRES.map((l) => (
          <li key={l.id} className="py-6 border-b border-ink-700 flex flex-col items-start">
            <h2 className="text-lg font-bold text-white">
              <Link href={`/bibliotheque/${l.id}`} className="hover:text-accent-light hover:underline">{l.titre}</Link>
            </h2>
            <p className="text-sm text-slate-500">{l.auteur}. {l.langue}, {l.pages} pages</p>
            <p className="text-slate-400 mt-3 mb-5 flex-1">{l.pourquoi}</p>
            <div className="flex items-center gap-4 flex-wrap">
              <Link href={`/bibliotheque/${l.id}`} className="btn-primary text-sm" aria-label={`Lire ${l.titre}`}>Lire</Link>
              <a href={l.source} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:underline">
                Licence {l.licence}, site de l'auteur
              </a>
            </div>
          </li>
        ))}
      </ul>

      <Section
        titre="Mes livres"
        intro="Les PDF que tu possèdes, lisibles ici. Ils restent dans ce navigateur : rien n'est envoyé sur le site, et il faut les ajouter à nouveau sur un autre appareil."
      >
        <MesLivres />
      </Section>

      <Section titre="Gratuits, chez leur auteur" intro="Leur licence, leur taille ou leur format empêche de les afficher ici. Le lien mène à la version officielle.">
        <ListeLiens livres={cites.filter((b) => b.free)} />
      </Section>

      <Section titre="Payants" intro="Cités par chapitre dans les leçons. Le lien mène chez l'éditeur.">
        <ListeLiens livres={cites.filter((b) => !b.free)} />
      </Section>
    </div>
  );
}
