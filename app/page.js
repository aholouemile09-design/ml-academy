import Link from "next/link";
import { LISTE_FORMATIONS, FORMATIONS } from "@/lib/formations";
import { CURRICULUM } from "@/lib/curriculum";
import { dureeModule } from "@/lib/planGenerator";
import { REPERES } from "@/lib/reperes";
import ProfileWidget from "@/components/ProfileWidget";
import HowItWorks from "@/components/HowItWorks";
import FAQ from "@/components/FAQ";
import BandeauActualites from "@/components/BandeauActualites";

// Chaque flux est gardé 24 h. La page, elle, est refaite toutes les heures : une
// source en panne au moment du rendu est donc réessayée avant le lendemain.
export const revalidate = 3600;

export default function Home() {
  return (
    <div>
      {/* ── HÉROS : le vrai début du parcours ML, pas une photo d'ambiance ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-[1.15fr_1fr] gap-12 lg:gap-16 items-center">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight leading-[1.08]">
            Devenez opérationnel en machine learning, en développement web ou
            en gestion de projet.
          </h1>
          <p className="mt-5 text-lg text-slate-400 leading-relaxed max-w-xl">
            Trois formations complètes, structurées en modules, avec exercices
            corrigés, quiz et révisions espacées. À votre rythme, du premier
            cours à l'évaluation finale.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#formations" className="btn-primary text-base px-6 py-3">
              Découvrir les formations
            </Link>
            <Link href="/tuteur" className="btn-secondary text-base px-6 py-3">
              Parler au tuteur AI
            </Link>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">{FORMATIONS.ml.titre}</h2>
          <p className="text-sm text-slate-500">
            {FORMATIONS.ml.modules} modules, {FORMATIONS.ml.lecons} leçons
          </p>
          <ol className="mt-4">
            {CURRICULUM.slice(0, 5).map((m, i) => (
              <li key={m.id} className="border-t border-ink-700">
                <Link
                  href={`/parcours/${m.id}`}
                  className="py-3 grid grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-2 items-baseline hover:underline underline-offset-4"
                >
                  <span className="text-slate-500 tabular-nums">{i + 1}</span>
                  <span className="font-medium text-white">{m.title}</span>
                  <span className="text-sm text-slate-500 tabular-nums">{dureeModule(m)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link
            href="/parcours"
            className="flex items-center min-h-[44px] pt-3 border-t border-ink-700 text-sm font-semibold text-accent-light hover:underline underline-offset-4"
          >
            Voir les {FORMATIONS.ml.modules} modules
          </Link>
        </div>
      </section>

      <div className="border-t border-ink-700">
        <BandeauActualites />
      </div>

      {/* ── LES FORMATIONS ───────────────────────────────────────────────── */}
      <section id="formations" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 scroll-mt-16">
        <h2 className="text-3xl font-bold text-white tracking-tight mb-8">Nos formations</h2>
        {LISTE_FORMATIONS.map((f) => {
          const photo = REPERES.find((r) => r.id === f.photo);
          return (
            <article key={f.href} className="border-t border-ink-700 py-8 grid sm:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)_auto] gap-x-8 gap-y-5 items-start">
              <figure>
                <img
                  src={photo.image} alt={photo.legende} width={photo.l} height={photo.h} loading="lazy"
                  className="w-full aspect-[8/5] object-cover object-[50%_30%] rounded-lg"
                />
                <figcaption className="mt-2 text-xs text-slate-500">
                  {photo.legende}{" "}
                  <a href={photo.source} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {photo.credit}
                  </a>
                </figcaption>
              </figure>
              <div>
                <h3 className="text-xl font-semibold text-white">{f.titre}</h3>
                <p className="mt-2 text-slate-400 leading-relaxed max-w-prose">{f.resume}</p>
                <p className="mt-3 text-sm text-slate-500">
                  {f.modules} modules, {f.lecons} leçons, {f.duree} d'étude. {f.niveau}.
                </p>
              </div>
              <Link href={f.href} className="btn-secondary sm:col-start-2 lg:col-start-3 justify-self-start" aria-label={`Voir la formation : ${f.titre}`}>
                Voir la formation
              </Link>
            </article>
          );
        })}
        <ProfileWidget />
      </section>

      {/* ── COMMENT ÇA MARCHE ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-3xl font-bold text-white tracking-tight mb-8">Comment ça marche</h2>
        <HowItWorks />
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-3xl font-bold text-white tracking-tight mb-8">Questions fréquentes</h2>
        <FAQ />
      </section>

      {/* ── APPEL À L'ACTION ─────────────────────────────────────────────── */}
      <section className="bg-ink-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Commencez aujourd'hui</h2>
            <p className="mt-1 text-slate-400">
              Choisissez votre formation et ouvrez la première leçon dans la minute.
            </p>
          </div>
          <Link href="/parcours" className="btn-primary text-base px-6 py-3">Commencer le parcours ML</Link>
        </div>
      </section>
    </div>
  );
}
