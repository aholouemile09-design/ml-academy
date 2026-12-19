"use client";

import ListeModules from "@/components/ListeModules";
import { WEB_CURRICULUM, WEB_LEVELS } from "@/lib/webdev";
import { FORMATIONS } from "@/lib/formations";
import { useUserProgress as useProgress } from "@/lib/userProgress";
import EnteteParcours from "@/components/EnteteParcours";
import MasteryMap from "@/components/MasteryMap";
import { computeWebMastery } from "@/lib/mastery";

export default function WebDev() {
  const progress = useProgress();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <EnteteParcours {...FORMATIONS.web} />

      <ListeModules modules={WEB_CURRICULUM} base="/webdev" niveaux={WEB_LEVELS} progress={progress} />

      <div className="mt-12">
        {progress && <MasteryMap modules={computeWebMastery(progress.quizScores || {})} title="Ta maîtrise par module" />}
      </div>

      <div className="mt-10 p-6 rounded-lg bg-ink-800">
        <h3 className="font-bold text-white mb-2">Ce que tu pourras construire</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-sm text-slate-400">
          <div>Portfolio personnel professionnel</div>
          <div>Dashboard de visualisation ML</div>
          <div>Interface pour tes APIs FastAPI</div>
          <div>SaaS / application web complète</div>
          <div>Site vitrine (ce modèle à adapter)</div>
          <div>Application avec authentification</div>
        </div>
      </div>
    </div>
  );
}
