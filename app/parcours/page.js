"use client";

import ListeModules from "@/components/ListeModules";
import { CURRICULUM, LEVELS } from "@/lib/curriculum";
import { FORMATIONS } from "@/lib/formations";
import { useUserProgress as useProgress } from "@/lib/userProgress";
import EnteteParcours from "@/components/EnteteParcours";
import MasteryMap from "@/components/MasteryMap";
import { computeMlMastery } from "@/lib/mastery";

export default function Parcours() {
  const progress = useProgress();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <EnteteParcours {...FORMATIONS.ml} />

      <ListeModules modules={CURRICULUM} base="/parcours" niveaux={LEVELS} progress={progress} />

      <div className="mt-12">
        {progress && <MasteryMap modules={computeMlMastery(progress.quizScores || {})} title="Ta maîtrise par module" />}
      </div>
    </div>
  );
}
