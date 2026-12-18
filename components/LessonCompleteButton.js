"use client";

import { useState } from "react";
import { useUserProgress } from "@/lib/userProgress";
import { formatDuration } from "@/lib/studyTime";

/**
 * Bouton « Marquer comme complétée » enrichi du temps passé sur le module.
 *
 * Le temps est écrit par le minuteur d'étude (StudyTimer), jamais ici :
 * compléter la leçon ne rajoute donc aucune seconde.
 */
export default function LessonCompleteButton({ moduleId, lessonId, isLastLesson }) {
  const ctx = useUserProgress();
  const [justCompleted, setJustCompleted] = useState(false);

  const done = ctx?.completedLessons?.includes(lessonId);
  const totalSeconds = ctx?.moduleTime?.[moduleId] || 0;

  const handleComplete = () => {
    ctx?.completeLesson(lessonId);
    setJustCompleted(true);
  };

  if (done) {
    return (
      <div className="flex flex-col gap-1">
        <span className="text-emerald-400 text-sm font-semibold">
          ✅ Leçon complétée (+50 XP)
        </span>
        {totalSeconds > 30 && (
          <span className="text-xs text-slate-500">
            ⏱ {formatDuration(totalSeconds)} passées sur ce module
            {justCompleted && isLastLesson && " — module terminé, bravo !"}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button onClick={handleComplete} className="btn-primary">
        Marquer comme complétée (+50 XP)
      </button>
      {totalSeconds > 30 && (
        <span className="text-xs text-slate-500">
          ⏱ {formatDuration(totalSeconds)} sur ce module
        </span>
      )}
    </div>
  );
}
