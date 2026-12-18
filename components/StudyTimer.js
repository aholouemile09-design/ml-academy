"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useUserProgress } from "@/lib/userProgress";
import { usePathname } from "next/navigation";
import { loadTimerState, saveTimerState, clearTimerState, moduleFromPath } from "@/lib/studyTime";

const HIDDEN_PATHS = ["/connexion", "/inscription"];

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function getTodayMinutes(studyPlan) {
  if (!studyPlan?.items?.length) return 0;
  const today = todayStr();
  return studyPlan.items
    .filter(item => item.date === today)
    .reduce((sum, item) => sum + (item.minutes || 0), 0);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const PRESETS = [15, 25, 30, 45, 60, 90];
const FLUSH_EVERY_MS = 60000; // une écriture par minute au plus pendant que ça tourne

export default function StudyTimer() {
  const ctx = useUserProgress();
  const pathname = usePathname();

  const planMinutes = getTodayMinutes(ctx?.studyPlan);
  const defaultMinutes = planMinutes || 25;

  const [open, setOpen] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(defaultMinutes * 60);
  const [remaining, setRemaining] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [customInput, setCustomInput] = useState(String(defaultMinutes));
  const [hydrated, setHydrated] = useState(false);

  // « Vierge » = l'utilisateur n'a ni démarré ni changé la durée. Seul un
  // minuteur vierge se réaligne automatiquement sur le plan du jour ; sinon
  // une pause réinitialiserait la session en cours (c'était le bug).
  const [pristine, setPristine] = useState(true);

  const intervalRef = useRef(null);
  const audioRef = useRef(null);
  const endsAtRef = useRef(null);

  // Début de la tranche de temps pas encore comptée ; null = rien à compter.
  const countedFromRef = useRef(null);
  const moduleRef = useRef(moduleFromPath(pathname));
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  // Verse au temps d'étude les secondes entières écoulées depuis la dernière
  // tranche, sans dépasser la fin du minuteur. Le reste (< 1 s) attend la
  // tranche suivante : chaque seconde est comptée une fois et une seule.
  const flush = useCallback((stop = false) => {
    const from = countedFromRef.current;
    if (from == null) return;
    const until = Math.min(Date.now(), endsAtRef.current ?? Date.now());
    const seconds = Math.max(0, Math.floor((until - from) / 1000));
    countedFromRef.current = stop ? null : from + seconds * 1000;
    if (seconds > 0) ctxRef.current?.addStudySeconds?.(moduleRef.current, seconds);
  }, []);

  // ── Restauration après rafraîchissement ────────────────────────────────
  useEffect(() => {
    const saved = loadTimerState();
    if (saved) {
      setTotalSeconds(saved.totalSeconds);
      setRemaining(saved.remaining);
      setRunning(saved.running);
      setFinished(!!saved.finished);
      setCustomInput(String(Math.round(saved.totalSeconds / 60)));
      setPristine(false);
      // L'onglet était fermé : ce trou n'est pas compté, on repart de maintenant.
      if (saved.running) {
        endsAtRef.current = saved.endsAt;
        countedFromRef.current = Date.now();
      }
    }
    setHydrated(true);
  }, []);

  // ── Persistance de l'état ──────────────────────────────────────────────
  useEffect(() => {
    if (!hydrated || pristine) return;
    saveTimerState({
      totalSeconds,
      remaining,
      running,
      finished,
      endsAt: running ? endsAtRef.current : null,
    });
  }, [hydrated, pristine, totalSeconds, remaining, running, finished]);

  // Réaligner sur le plan du jour — uniquement si le minuteur est vierge.
  useEffect(() => {
    if (!hydrated || !pristine) return;
    const mins = planMinutes || 25;
    setTotalSeconds(mins * 60);
    setRemaining(mins * 60);
    setCustomInput(String(mins));
  }, [planMinutes, hydrated, pristine]);

  // Le restant se déduit de l'horodatage de fin : reste juste même si
  // l'onglet passe en arrière-plan et que setInterval est bridé.
  const tick = useCallback(() => {
    if (endsAtRef.current == null) return;
    const left = Math.max(0, Math.round((endsAtRef.current - Date.now()) / 1000));
    setRemaining(left);
    if (left === 0) {
      flush(true);
      setRunning(false);
      setFinished(true);
      endsAtRef.current = null;
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } else if (Date.now() - countedFromRef.current >= FLUSH_EVERY_MS) {
      flush();
    }
  }, [flush]);

  useEffect(() => {
    if (running) {
      tick();
      intervalRef.current = setInterval(tick, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, tick]);

  // Resynchroniser au retour sur l'onglet ; enregistrer quand il passe en
  // arrière-plan ou se ferme (pagehide). L'écriture locale est synchrone et
  // survit à la fermeture ; le compte la rattrape au chargement suivant.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) flush();
      else if (running) tick();
    };
    const onPageHide = () => flush();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [running, tick, flush]);

  // Changement de page : la tranche écoulée revient au module qu'on quitte.
  useEffect(() => {
    flush();
    moduleRef.current = moduleFromPath(pathname);
  }, [pathname, flush]);

  const handleStart = () => {
    setFinished(false);
    setPristine(false);
    endsAtRef.current = Date.now() + remaining * 1000;
    countedFromRef.current = Date.now();
    setRunning(true);
  };

  const handlePause = () => {
    flush(true);
    // On fige le restant réel avant d'arrêter — sans écraser la durée totale.
    if (endsAtRef.current != null) {
      setRemaining(Math.max(0, Math.round((endsAtRef.current - Date.now()) / 1000)));
    }
    endsAtRef.current = null;
    setRunning(false);
  };

  const handleReset = () => {
    flush(true);
    setRunning(false);
    setFinished(false);
    endsAtRef.current = null;
    setRemaining(totalSeconds);
    setPristine(true);
    clearTimerState();
  };

  const applyMinutes = (mins) => {
    flush(true);
    const secs = mins * 60;
    setTotalSeconds(secs);
    setRemaining(secs);
    setRunning(false);
    setFinished(false);
    setPristine(false);
    endsAtRef.current = null;
    setCustomInput(String(mins));
  };

  const handleCustom = (e) => {
    const val = parseInt(e.target.value);
    setCustomInput(e.target.value);
    if (val > 0 && val <= 300) applyMinutes(val);
  };

  if (HIDDEN_PATHS.includes(pathname)) return null;
  if (!ctx?.user) return null;

  const progress = totalSeconds > 0 ? (totalSeconds - remaining) / totalSeconds : 0;
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const ringColor = finished ? "#f87171" : running ? "#6366f1" : "#475569";

  return (
    <>
      {/* Son de fin (bip discret) */}
      <audio ref={audioRef} preload="auto">
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAA..." type="audio/wav" />
      </audio>

      <div className="fixed bottom-6 left-6 z-40 flex flex-col items-start gap-2">
        {/* Panneau étendu */}
        {open && (
          <div className="bg-ink-900 border border-ink-700 rounded-2xl shadow-2xl p-5 w-64 animate-fade-in">
            {finished ? (
              <div className="text-center space-y-3">
                <div className="text-4xl animate-bounce">🎉</div>
                <p className="text-white font-semibold">Temps écoulé !</p>
                <p className="text-sm text-slate-400 leading-snug">
                  Bravo pour ta session. Prends une vraie pause — lève-toi, étire-toi, hydrate-toi. 💧
                </p>
                <button onClick={handleReset} className="btn-primary text-sm w-full">
                  Nouvelle session
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Minuteur d'étude</p>
                  {planMinutes > 0 && (
                    <span className="text-xs text-accent-light bg-accent/10 px-2 py-0.5 rounded-full">
                      Plan: {planMinutes} min
                    </span>
                  )}
                </div>

                {/* Anneau + temps */}
                <div className="flex justify-center">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="absolute inset-0 -rotate-90" viewBox="0 0 56 56">
                      <circle cx="28" cy="28" r={radius} fill="none" stroke="#1e293b" strokeWidth="4" />
                      <circle
                        cx="28" cy="28" r={radius} fill="none"
                        stroke={ringColor} strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
                      />
                    </svg>
                    <span className={`text-2xl font-mono font-bold ${running ? "text-white" : "text-slate-400"}`}>
                      {formatTime(remaining)}
                    </span>
                  </div>
                </div>

                {/* Contrôles */}
                <div className="flex gap-2 justify-center">
                  {!running ? (
                    <button onClick={handleStart} className="btn-primary text-sm flex-1">
                      ▶ {remaining < totalSeconds ? "Reprendre" : "Démarrer"}
                    </button>
                  ) : (
                    <button onClick={handlePause} className="btn-secondary text-sm flex-1">
                      ⏸ Pause
                    </button>
                  )}
                  <button onClick={handleReset} className="btn-secondary text-sm px-3" title="Réinitialiser">
                    ↺
                  </button>
                </div>

                {/* Durée rapide */}
                {!running && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-600">Changer la durée</p>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESETS.map(m => (
                        <button key={m} onClick={() => applyMinutes(m)}
                          className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                            totalSeconds === m * 60
                              ? "border-accent bg-accent/15 text-white"
                              : "border-ink-700 text-slate-500 hover:border-accent/40"
                          }`}>
                          {m}min
                        </button>
                      ))}
                    </div>
                    <input
                      type="number" min="1" max="300"
                      value={customInput}
                      onChange={handleCustom}
                      placeholder="Min personnalisé"
                      className="w-full bg-ink-950 border border-ink-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-accent"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bouton flottant */}
        <button
          onClick={() => setOpen(o => !o)}
          aria-label="Minuteur d'étude"
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform relative ${
            finished
              ? "bg-gradient-to-br from-rose-500 to-orange-500 animate-pulse"
              : running
              ? "bg-accent"
              : "bg-ink-800 border border-ink-700"
          }`}
        >
          {running ? (
            <svg className="absolute inset-0 -rotate-90 w-14 h-14" viewBox="0 0 56 56">
              {/* Blanc translucide pour la piste, blanc plein pour la part
                  écoulée : l'anneau est posé sur le bouton, qui porte l'accent.
                  Il suit donc la couleur du bouton sans la nommer, dans les
                  deux thèmes. */}
              <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
              <circle
                cx="28" cy="28" r="24" fill="none"
                stroke="#ffffff" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 24}
                strokeDashoffset={2 * Math.PI * 24 * (1 - progress)}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
          ) : null}
          <span className="text-xl relative z-10">{finished ? "🎉" : "⏱️"}</span>
        </button>

        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95) translateY(4px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .animate-fade-in { animation: fade-in 0.2s ease-out; }
        `}</style>
      </div>
    </>
  );
}
