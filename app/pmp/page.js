"use client";

import ListeModules from "@/components/ListeModules";
import { PMP_CURRICULUM, PMP_LEVELS } from "@/lib/pmp";
import { FORMATIONS } from "@/lib/formations";
import { useUserProgress as useProgress } from "@/lib/userProgress";
import EnteteParcours from "@/components/EnteteParcours";
import MasteryMap from "@/components/MasteryMap";
import PmpReadiness from "@/components/PmpReadiness";
import { computePmpMastery, computePmpReadiness } from "@/lib/mastery";

export default function Pmp() {
  const progress = useProgress();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <EnteteParcours {...FORMATIONS.pmp} />

      <ListeModules modules={PMP_CURRICULUM} base="/pmp" niveaux={PMP_LEVELS} progress={progress} />

      <div className="mt-12">
        {progress && (
          <>
            <PmpReadiness readiness={computePmpReadiness(progress.quizScores || {})} />
            <MasteryMap modules={computePmpMastery(progress.quizScores || {})} title="Maîtrise par module PMP" />
          </>
        )}
      </div>

      <div className="mt-10 p-6 rounded-lg bg-ink-800">
        <h3 className="font-bold text-white mb-2">Ce parcours te prépare à</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-sm text-slate-400">
          <div>Réussir l'examen PMP 2026 (PMBOK 8)</div>
          <div>Maîtriser le mindset et l'éthique PMI</div>
          <div>Les 3 domaines : People, Process, Business</div>
          <div>Prédictif, agile et hybride</div>
          <div>Le calcul de la valeur acquise (EVM)</div>
          <div>T'auto-évaluer avec un examen blanc</div>
        </div>
        <p className="text-xs text-slate-500 mt-4">
          À noter : le PMP exige aussi de l'expérience en gestion de projet et 35 heures de formation pour candidater, voir le module « Fondamentaux ».
        </p>
      </div>
    </div>
  );
}
