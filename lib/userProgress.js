"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import AuthRequiredNotice from "@/components/AuthRequiredNotice";
import { todayStr, computeStreak } from "@/lib/streak";
import { addModuleSeconds, loadModuleTime, mergeModuleTime, storeModuleTime } from "@/lib/studyTime";

const defaultRow = {
  displayName: "",
  colorId: "indigo",
  avatarId: "robot",
  completedLessons: [],
  quizScores: {},
  calendarChecks: {},
  calendarStart: "",
  trackPreference: "ml",
  xp: 0,
  avatarUrl: null,
  activityDates: [],
  streakRecord: 0,
  weeklyGoalType: "lessons",
  weeklyGoalTarget: 5,
  reminderOptIn: false,
  studyPlan: null,
  lessonNotes: {},
  moduleTime: {},
};

function rowFromDb(row) {
  return {
    displayName: row.display_name || "",
    colorId: row.color_id || "indigo",
    avatarId: row.avatar_id || "robot",
    completedLessons: row.completed_lessons || [],
    quizScores: row.quiz_scores || {},
    calendarChecks: row.calendar_checks || {},
    calendarStart: row.calendar_start || "",
    trackPreference: row.track_preference || "ml",
    xp: row.xp || 0,
    avatarUrl: row.avatar_url || null,
    activityDates: row.activity_dates || [],
    streakRecord: row.streak_record || 0,
    weeklyGoalType: row.weekly_goal_type || "lessons",
    weeklyGoalTarget: row.weekly_goal_target || 5,
    reminderOptIn: row.reminder_opt_in || false,
    studyPlan: row.study_plan || null,
    lessonNotes: row.lesson_notes || {},
    moduleTime: row.module_time || {},
  };
}

function recordActivity(currentDates, currentRecord) {
  const today = todayStr();
  const dates = currentDates.includes(today) ? currentDates : [...currentDates, today];
  const { current } = computeStreak(dates);
  const record = Math.max(currentRecord, current);
  return { activityDates: dates, streakRecord: record };
}

const UserProgressContext = createContext(null);

export function UserProgressProvider({ children }) {
  const [supabase] = useState(() => createClient());
  const [user, setUser] = useState(null);
  const [data, setData] = useState(defaultRow);
  const [ready, setReady] = useState(false);
  // Une écriture a été abandonnée faute de session : il faut le dire.
  const [needsAuth, setNeedsAuth] = useState(false);

  const loadRow = useCallback(async (userId) => {
    const { data: row } = await supabase.from("user_progress").select("*").eq("user_id", userId).single();
    if (!row) return;
    // Rapproche le cumul local (écrit jusqu'à la fermeture de l'onglet) et celui
    // du compte : le maximum par module, puis chacun rattrape l'autre. Le local
    // repart ainsi d'au moins la valeur du compte, et n'écrase rien en dessous.
    const server = row.module_time || {};
    const merged = mergeModuleTime(loadModuleTime(userId), server);
    storeModuleTime(userId, merged);
    setData({ ...rowFromDb(row), moduleTime: merged });
    if (Object.keys(merged).some((k) => merged[k] > (server[k] || 0))) {
      await supabase.from("user_progress").update({ module_time: merged }).eq("user_id", userId);
    }
  }, [supabase]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (!mounted) return;
      setUser(u || null);
      if (u) loadRow(u.id).then(() => mounted && setReady(true));
      else setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setUser(u);
      if (u) { setNeedsAuth(false); loadRow(u.id); }
      else setData(defaultRow);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, loadRow]);

  const persist = async (patch) => {
    // Sans compte, rien ne peut être écrit. Le dire, plutôt que de laisser
    // croire que le clic a été pris en compte.
    if (!user) {
      setNeedsAuth(true);
      return;
    }
    setData((d) => ({ ...d, ...patch }));
    const dbPatch = {};
    if ("displayName" in patch) dbPatch.display_name = patch.displayName;
    if ("colorId" in patch) dbPatch.color_id = patch.colorId;
    if ("avatarId" in patch) dbPatch.avatar_id = patch.avatarId;
    if ("completedLessons" in patch) dbPatch.completed_lessons = patch.completedLessons;
    if ("quizScores" in patch) dbPatch.quiz_scores = patch.quizScores;
    if ("calendarChecks" in patch) dbPatch.calendar_checks = patch.calendarChecks;
    if ("calendarStart" in patch) dbPatch.calendar_start = patch.calendarStart;
    if ("trackPreference" in patch) dbPatch.track_preference = patch.trackPreference;
    if ("xp" in patch) dbPatch.xp = patch.xp;
    if ("activityDates" in patch) dbPatch.activity_dates = patch.activityDates;
    if ("streakRecord" in patch) dbPatch.streak_record = patch.streakRecord;
    if ("weeklyGoalType" in patch) dbPatch.weekly_goal_type = patch.weeklyGoalType;
    if ("weeklyGoalTarget" in patch) dbPatch.weekly_goal_target = patch.weeklyGoalTarget;
    if ("reminderOptIn" in patch) dbPatch.reminder_opt_in = patch.reminderOptIn;
    if ("studyPlan" in patch) dbPatch.study_plan = patch.studyPlan;
    if ("avatarUrl" in patch) dbPatch.avatar_url = patch.avatarUrl;
    if ("lessonNotes" in patch) dbPatch.lesson_notes = patch.lessonNotes;
    if ("moduleTime" in patch) dbPatch.module_time = patch.moduleTime;
    await supabase.from("user_progress").update(dbPatch).eq("user_id", user.id);
  };

  const completeLesson = (lessonId) => {
    if (data.completedLessons.includes(lessonId)) return;
    const activity = recordActivity(data.activityDates, data.streakRecord);
    persist({ completedLessons: [...data.completedLessons, lessonId], xp: data.xp + 50, ...activity });
  };

  const saveQuiz = (moduleId, score, total) => {
    const prev = data.quizScores[moduleId];
    const gained = !prev || score > prev.score ? (score - (prev?.score || 0)) * 25 : 0;
    const activity = recordActivity(data.activityDates, data.streakRecord);
    persist({
      quizScores: { ...data.quizScores, [moduleId]: { score: Math.max(score, prev?.score || 0), total } },
      xp: data.xp + Math.max(gained, 0),
      ...activity,
    });
  };

  const saveLessonNote = (lessonId, text) => {
    persist({ lessonNotes: { ...data.lessonNotes, [lessonId]: text } });
  };

  /** Ajoute au cumul d'un module des secondes de minuteur. Seul le minuteur
   *  écrit le temps d'étude : la complétion d'une leçon n'y touche pas, ce qui
   *  exclut tout double comptage. */
  const addStudySeconds = (moduleId, seconds) => {
    if (!user || typeof moduleId !== "string" || !moduleId) return;
    // Une tranche dépasse rarement une minute ; 5 h est le plafond du minuteur.
    if (!Number.isInteger(seconds) || seconds <= 0 || seconds > 5 * 3600) return;
    persist({ moduleTime: addModuleSeconds(user.id, moduleId, seconds) });
  };

  const updateGoal = (goalType, goalTarget, reminderOptIn) => {
    persist({ weeklyGoalType: goalType, weeklyGoalTarget: goalTarget, reminderOptIn });
  };

  const resetProgress = () => persist({ completedLessons: [], quizScores: {}, calendarChecks: {}, xp: 0, activityDates: [], streakRecord: 0 });

  const updateProfile = (patch) => persist(patch);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // Fusionne d'anciennes données localStorage (pré-Supabase) dans le compte, une seule fois.
  const importLegacy = async (legacy) => {
    if (!user) return;
    const mergedLessons = Array.from(new Set([...data.completedLessons, ...(legacy.completedLessons || [])]));
    const mergedQuizzes = { ...data.quizScores };
    for (const [k, v] of Object.entries(legacy.quizScores || {})) {
      if (!mergedQuizzes[k] || v.score > mergedQuizzes[k].score) mergedQuizzes[k] = v;
    }
    const recomputedXp =
      mergedLessons.length * 50 + Object.values(mergedQuizzes).reduce((sum, q) => sum + q.score * 25, 0);
    await persist({ completedLessons: mergedLessons, quizScores: mergedQuizzes, xp: recomputedXp });
  };

  return (
    <UserProgressContext.Provider
      value={{
        ...data,
        loaded: ready,
        ready,
        user,
        needsAuth,
        completeLesson,
        saveQuiz,
        resetProgress,
        updateProfile,
        updateGoal,
        // Le plan daté se régénère ; la proposition de parcours, elle, reste.
        saveStudyPlan: (plan) => persist({ studyPlan: { ...plan, proposition: data.studyPlan?.proposition } }),
        saveLessonNote,
        addStudySeconds,
        signOut,
        importLegacy,
      }}
    >
      {children}
      {needsAuth && <AuthRequiredNotice onClose={() => setNeedsAuth(false)} />}
    </UserProgressContext.Provider>
  );
}

export function useUserProgress() {
  return useContext(UserProgressContext);
}

export { computeStats } from "@/lib/progressStats";
