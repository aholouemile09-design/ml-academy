/**
 * Suivi du temps d'étude.
 *
 * Deux mécanismes distincts :
 *
 *  1. L'ÉTAT DU MINUTEUR (`codegraft-timer`) — pour que le compte à rebours
 *     survive à un rafraîchissement. On stocke un horodatage de fin absolu
 *     plutôt qu'un nombre de secondes restantes : c'est la seule façon de
 *     rester juste si l'onglet est mis en arrière-plan (les navigateurs
 *     bridant setInterval à ~1 Hz, voire moins, sur les onglets inactifs).
 *
 *  2. LE TEMPS PAR MODULE (`codegraft-module-time:<compte>`) — le cumul du
 *     temps pendant lequel le minuteur a tourné, rangé par module (ou
 *     « hors-module »). C'est la seule mesure du temps d'étude.
 */

const TIMER_KEY = "codegraft-timer";
const MODULE_TIME_KEY = "codegraft-module-time";

const canUseStorage = () => typeof window !== "undefined" && !!window.localStorage;

/* ── État du minuteur ────────────────────────────────────────────────────── */

export function loadTimerState() {
  if (!canUseStorage()) return null;
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (typeof s?.totalSeconds !== "number") return null;

    // En cours : on recalcule le restant depuis l'horodatage de fin.
    if (s.running && typeof s.endsAt === "number") {
      const remaining = Math.max(0, Math.round((s.endsAt - Date.now()) / 1000));
      return { ...s, remaining, running: remaining > 0, finished: remaining === 0 };
    }
    return { ...s, running: false };
  } catch {
    return null;
  }
}

export function saveTimerState(state) {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(TIMER_KEY, JSON.stringify(state));
  } catch {
    /* quota dépassé ou mode privé — le minuteur fonctionne quand même en mémoire */
  }
}

export function clearTimerState() {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(TIMER_KEY);
  } catch {
    /* ignoré */
  }
}

/* ── Temps passé par module ──────────────────────────────────────────────── */

// Le cumul local est rangé par compte : deux comptes sur le même navigateur ne
// doivent pas se prêter leur temps. Il sert de tampon synchrone, écrit même à
// la fermeture de l'onglet, et il est rapproché du compte au chargement suivant.
const moduleTimeKey = (userId) => `${MODULE_TIME_KEY}:${userId}`;

export function loadModuleTime(userId) {
  if (!userId || !canUseStorage()) return {};
  try {
    const own = localStorage.getItem(moduleTimeKey(userId));
    // Ancienne clé non rangée par compte : reprise une seule fois.
    return JSON.parse(own ?? localStorage.getItem(MODULE_TIME_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function storeModuleTime(userId, all) {
  if (!userId || !canUseStorage()) return;
  try {
    localStorage.setItem(moduleTimeKey(userId), JSON.stringify(all));
    localStorage.removeItem(MODULE_TIME_KEY);
  } catch {
    /* ignoré */
  }
}

/** Ajoute des secondes au cumul local d'un module. Retourne le relevé complet. */
export function addModuleSeconds(userId, moduleId, seconds) {
  const all = loadModuleTime(userId);
  all[moduleId] = (all[moduleId] || 0) + Math.round(seconds);
  storeModuleTime(userId, all);
  return all;
}

/** Fusionne deux relevés (local + serveur) en gardant le maximum par module. */
export function mergeModuleTime(a = {}, b = {}) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] = Math.max(out[k] || 0, v || 0);
  }
  return out;
}

/** Secondes passées hors d'une page de module (tableau de bord, révision…). */
export const HORS_MODULE = "hors-module";

/** Module de la page affichée : /parcours/x, /webdev/x, /pmp/x → x. */
export function moduleFromPath(pathname) {
  const m = pathname?.match(/^\/(?:parcours|webdev|pmp)\/([^/?#]+)/);
  return m ? decodeURIComponent(m[1]) : HORS_MODULE;
}

export function totalStudySeconds(moduleTime = {}) {
  return Object.values(moduleTime).reduce((sum, v) => sum + (Number(v) || 0), 0);
}

/* ── Formatage ───────────────────────────────────────────────────────────── */

/** 3725 → "1 h 02 min" · 125 → "2 min" · 45 → "45 s" */
export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s < 60) return `${s} s`;

  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);

  if (h === 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, "0")} min`;
}
