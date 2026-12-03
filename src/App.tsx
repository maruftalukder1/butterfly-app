// Butterfly — Dec 4 2026 bug-fix release: zero initial progress, real practice exercises, fixed bottom bar, profile editing, voice input
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CompletionCelebrationModal } from "./components/CompletionCelebrationModal";
import {
  ButterflyLogo,
  FlappingButterflyLoader,
} from "./components/ButterflyLogo";
import { ChatScreen } from "./screens/ChatScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { OnboardingFlow } from "./screens/OnboardingFlow";
import { PracticeExerciseScreen } from "./screens/PracticeExerciseScreen";
import { PremiumScreen } from "./screens/PremiumScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { TutorHomeScreen } from "./screens/TutorHomeScreen";
import {
  AuthUser,
  extractNameFromSupabaseUser,
  signOutUser,
} from "./services/auth";
import { loadCloudProfile, saveCloudProfile } from "./services/cloudSync";
import { isDemoMode, sendMessage } from "./services/modelApi";
import { supabase } from "./services/supabase";
import {
  ChatMessage,
  DEFAULT_PREFERENCES,
  INITIAL_MESSAGES,
  ProgressStats,
  ScreenId,
  SkillInterest,
  UserPreferences,
  ZERO_STATS,
} from "./types/app";
import { playSoftPop } from "./utils/sound";

const STORAGE_KEYS = {
  onboardingDone: "butterfly_onboarding_done_v1",
  preferences: "butterfly_preferences_v1",
  stats: "butterfly_stats_v1",
  credits: "butterfly_credits_v1",
  demoMigrated: "butterfly_demo_migrated_v1",
};

const DEMO_RETRY_VARIATIONS = [
  "Give another natural speaking tip and example sentence for: ",
  "Suggest helpful vocabulary and a fresh phrasing for: ",
  "Share a French café or daily conversation tip inspired by: ",
];

function loadInitialOnboardingDone(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.onboardingDone) === "true";
  } catch {
    return false;
  }
}

function hasSavedLocalName(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return typeof parsed.name === "string" && parsed.name.trim().length > 0;
  } catch {
    return false;
  }
}

function loadInitialPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (raw) {
      return { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<UserPreferences>) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PREFERENCES;
}

function isLegacyDemoStats(parsed: Partial<ProgressStats>): boolean {
  return (
    parsed.streakDays === 12 &&
    parsed.wordsLearned === 142 &&
    typeof parsed.xp === "number" &&
    parsed.xp >= 600 &&
    parsed.xp <= 700 &&
    typeof parsed.dailyMinutesDone === "number" &&
    parsed.dailyMinutesDone <= 20 &&
    parsed.completedSessions === undefined &&
    parsed.skillProgress === undefined
  );
}

function loadInitialStats(): ProgressStats {
  try {
    const alreadyMigrated =
      window.localStorage.getItem(STORAGE_KEYS.demoMigrated) === "true";
    const raw = window.localStorage.getItem(STORAGE_KEYS.stats);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressStats>;
      if (!alreadyMigrated) {
        window.localStorage.setItem(STORAGE_KEYS.demoMigrated, "true");
        if (isLegacyDemoStats(parsed)) {
          const freshZero: ProgressStats = {
            ...ZERO_STATS,
            skillProgress: { ...ZERO_STATS.skillProgress },
            courseProgress: { ...ZERO_STATS.courseProgress },
          };
          window.localStorage.setItem(
            STORAGE_KEYS.stats,
            JSON.stringify(freshZero)
          );
          return freshZero;
        }
      }
      return {
        ...ZERO_STATS,
        ...parsed,
        skillProgress: {
          ...ZERO_STATS.skillProgress,
          ...(parsed.skillProgress || {}),
        },
        courseProgress: {
          ...ZERO_STATS.courseProgress,
          ...(parsed.courseProgress || {}),
        },
      };
    }
    if (!alreadyMigrated) {
      window.localStorage.setItem(STORAGE_KEYS.demoMigrated, "true");
    }
  } catch {
    // ignore storage errors
  }
  return {
    ...ZERO_STATS,
    skillProgress: { ...ZERO_STATS.skillProgress },
    courseProgress: { ...ZERO_STATS.courseProgress },
  };
}

function cloneDefaultPreferences(): UserPreferences {
  return {
    ...DEFAULT_PREFERENCES,
    interests: [...DEFAULT_PREFERENCES.interests],
  };
}

function cloneZeroStats(): ProgressStats {
  return {
    ...ZERO_STATS,
    skillProgress: { ...ZERO_STATS.skillProgress },
    courseProgress: { ...ZERO_STATS.courseProgress },
  };
}

function clearAllButterflyLocalStorage(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith("butterfly_")) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

function writeLocalAppState(
  prefs: UserPreferences,
  st: ProgressStats,
  cr: number,
  done: boolean
): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(prefs));
    window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(st));
    window.localStorage.setItem(STORAGE_KEYS.credits, String(cr));
    if (done) {
      window.localStorage.setItem(STORAGE_KEYS.onboardingDone, "true");
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.onboardingDone);
    }
  } catch {
    // ignore storage errors
  }
}

function loadInitialCredits(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.credits);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return 300;
}

export default function App() {
  const [onboardingDone, setOnboardingDone] = useState<boolean>(
    loadInitialOnboardingDone
  );
  const [preferences, setPreferences] = useState<UserPreferences>(
    loadInitialPreferences
  );
  const [stats, setStats] = useState<ProgressStats>(loadInitialStats);

  const [screen, setScreen] = useState<ScreenId>(() =>
    loadInitialOnboardingDone() ? "home" : "onboarding"
  );
  const [returnScreenFromPremium, setReturnScreenFromPremium] =
    useState<ScreenId>("tutor");
  const [activePracticeSkill, setActivePracticeSkill] =
    useState<SkillInterest>("Speaking");
  const [returnScreenFromPractice, setReturnScreenFromPractice] =
    useState<ScreenId>("home");
  const [onboardingSessionId, setOnboardingSessionId] = useState(0);
  const [openCoursesOnHome, setOpenCoursesOnHome] = useState(false);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const hadLocalNameAtBootRef = useRef<boolean>(hasSavedLocalName());
  const signUpInOnboardingRef = useRef<boolean>(false);
  const cloudHydratedUserIdRef = useRef<string | null>(null);
  const inFlightHydrationRef = useRef<{
    userId: string;
    promise: Promise<void>;
  } | null>(null);
  const skipNextCloudSaveRef = useRef<boolean>(false);
  const suppressLocalWriteOnceRef = useRef<boolean>(false);
  const cloudSaveTimerRef = useRef<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isSending, setIsSending] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [credits, setCredits] = useState<number>(loadInitialCredits);
  const [celebration, setCelebration] = useState<{
    open: boolean;
    title: string;
    subtitle: string;
  }>({ open: false, title: "", subtitle: "" });

  const latestStateRef = useRef({
    authUser,
    preferences,
    stats,
    credits,
    onboardingDone,
  });
  latestStateRef.current = {
    authUser,
    preferences,
    stats,
    credits,
    onboardingDone,
  };

  const retryCountRef = useRef(0);

  const clearPendingCloudSave = useCallback(() => {
    if (cloudSaveTimerRef.current !== null) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }
  }, []);

  const resetLocalGuestState = useCallback(() => {
    clearPendingCloudSave();
    signUpInOnboardingRef.current = false;
    hadLocalNameAtBootRef.current = false;
    cloudHydratedUserIdRef.current = null;
    inFlightHydrationRef.current = null;
    skipNextCloudSaveRef.current = false;
    suppressLocalWriteOnceRef.current = true;
    clearAllButterflyLocalStorage();

    setAuthUser(null);
    setPreferences(cloneDefaultPreferences());
    setStats(cloneZeroStats());
    setMessages(INITIAL_MESSAGES);
    setCredits(300);
    setCelebration({ open: false, title: "", subtitle: "" });
    setOpenCoursesOnHome(false);
    setOnboardingSessionId((prev) => prev + 1);
    setOnboardingDone(false);
    setScreen("onboarding");
  }, [clearPendingCloudSave]);

  const hydrateCloudForUser = useCallback(async (nextUser: AuthUser) => {
    if (cloudHydratedUserIdRef.current === nextUser.id) return;
    if (inFlightHydrationRef.current?.userId === nextUser.id) {
      await inFlightHydrationRef.current.promise;
      return;
    }

    const promise = (async () => {
      const cloudRow = await loadCloudProfile(nextUser.id);
      if (cloudRow) {
        const bundle = cloudRow.stats || {};
        const mergedPrefs: UserPreferences = {
          ...DEFAULT_PREFERENCES,
          ...(bundle.preferences || {}),
          name:
            cloudRow.name?.trim() ||
            bundle.preferences?.name?.trim() ||
            nextUser.name,
          avatarUrl: cloudRow.avatar_url ?? bundle.preferences?.avatarUrl ?? "",
          email: nextUser.email || bundle.preferences?.email || "",
          isGuest: false,
        };
        const rawStats: Partial<ProgressStats> = bundle.stats || {};
        const mergedStats: ProgressStats = {
          ...ZERO_STATS,
          ...rawStats,
          skillProgress: {
            ...ZERO_STATS.skillProgress,
            ...(rawStats.skillProgress || {}),
          },
          courseProgress: {
            ...ZERO_STATS.courseProgress,
            ...(rawStats.courseProgress || {}),
          },
        };
        const mergedCredits =
          typeof bundle.credits === "number" &&
          Number.isFinite(bundle.credits) &&
          bundle.credits >= 0
            ? bundle.credits
            : 300;
        const mergedOnboardingDone =
          typeof bundle.onboardingDone === "boolean"
            ? bundle.onboardingDone
            : true;

        skipNextCloudSaveRef.current = true;
        suppressLocalWriteOnceRef.current = false;
        hadLocalNameAtBootRef.current = true;

        setPreferences(mergedPrefs);
        setStats(mergedStats);
        setCredits(mergedCredits);
        setOnboardingDone(mergedOnboardingDone);
        writeLocalAppState(
          mergedPrefs,
          mergedStats,
          mergedCredits,
          mergedOnboardingDone
        );

        if (!signUpInOnboardingRef.current && mergedOnboardingDone) {
          setScreen((prevScreen) =>
            prevScreen === "onboarding" ? "home" : prevScreen
          );
        }
      } else {
        const snap = latestStateRef.current;
        const initialPrefs: UserPreferences = {
          ...snap.preferences,
          email: nextUser.email,
          isGuest: false,
          name: hadLocalNameAtBootRef.current
            ? snap.preferences.name || nextUser.name
            : nextUser.name,
        };
        const initialDone = signUpInOnboardingRef.current
          ? snap.onboardingDone
          : true;

        skipNextCloudSaveRef.current = true;
        suppressLocalWriteOnceRef.current = false;
        setPreferences(initialPrefs);
        if (!signUpInOnboardingRef.current) {
          setOnboardingDone(true);
        }
        writeLocalAppState(
          initialPrefs,
          snap.stats,
          snap.credits,
          initialDone
        );

        await saveCloudProfile(
          nextUser.id,
          initialPrefs.name,
          initialPrefs.avatarUrl || "",
          {
            preferences: initialPrefs,
            stats: snap.stats,
            credits: snap.credits,
            onboardingDone: initialDone,
          }
        );

        if (!signUpInOnboardingRef.current) {
          setScreen((prevScreen) =>
            prevScreen === "onboarding" ? "home" : prevScreen
          );
        }
      }

      cloudHydratedUserIdRef.current = nextUser.id;
    })();

    inFlightHydrationRef.current = { userId: nextUser.id, promise };
    try {
      await promise;
    } finally {
      if (inFlightHydrationRef.current?.promise === promise) {
        inFlightHydrationRef.current = null;
      }
    }
  }, []);

  // Supabase Auth Session Persistence & Auth State Subscription
  useEffect(() => {
    let active = true;

    const toAuthUser = (supaUser: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    }): AuthUser => ({
      id: supaUser.id,
      name: extractNameFromSupabaseUser(supaUser),
      email: supaUser.email || "",
      isGuest: false,
    });

    const initSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        if (data.session?.user) {
          const nextUser = toAuthUser(data.session.user);
          setAuthUser(nextUser);
          await hydrateCloudForUser(nextUser);
        }
      } catch {
        // Ignore network/session errors and fall back to local state
      } finally {
        if (active) {
          setAuthChecking(false);
        }
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (session?.user) {
        const nextUser = toAuthUser(session.user);
        setAuthUser(nextUser);
        void hydrateCloudForUser(nextUser);
      } else if (event === "SIGNED_OUT") {
        if (
          latestStateRef.current.authUser !== null ||
          latestStateRef.current.onboardingDone
        ) {
          resetLocalGuestState();
        }
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hydrateCloudForUser, resetLocalGuestState]);

  // Persist state locally and debounced to Supabase when logged in
  useEffect(() => {
    if (authChecking) return;

    if (suppressLocalWriteOnceRef.current) {
      suppressLocalWriteOnceRef.current = false;
      return;
    }

    try {
      window.localStorage.setItem(
        STORAGE_KEYS.preferences,
        JSON.stringify(preferences)
      );
      window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
      window.localStorage.setItem(STORAGE_KEYS.credits, String(credits));
    } catch {
      // ignore storage errors
    }

    if (
      !authUser ||
      preferences.isGuest ||
      cloudHydratedUserIdRef.current !== authUser.id
    ) {
      return;
    }

    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    clearPendingCloudSave();
    cloudSaveTimerRef.current = window.setTimeout(() => {
      cloudSaveTimerRef.current = null;
      void saveCloudProfile(
        authUser.id,
        preferences.name,
        preferences.avatarUrl || "",
        {
          preferences,
          stats,
          credits,
          onboardingDone,
        }
      );
    }, 800);

    return () => {
      clearPendingCloudSave();
    };
  }, [
    preferences,
    stats,
    credits,
    onboardingDone,
    authUser,
    authChecking,
    clearPendingCloudSave,
  ]);

  const handleCompleteOnboarding = useCallback(
    (nextPrefs: UserPreferences) => {
      signUpInOnboardingRef.current = false;
      hadLocalNameAtBootRef.current = true;
      setPreferences(nextPrefs);
      setStats((prev) => ({
        ...prev,
        dailyMinutesDone: Math.min(
          prev.dailyMinutesDone,
          nextPrefs.dailyGoalMinutes
        ),
      }));
      if (!nextPrefs.isGuest && authUser) {
        void supabase.auth
          .updateUser({ data: { name: nextPrefs.name } })
          .catch(() => {});
      }
      setOnboardingDone(true);
      try {
        window.localStorage.setItem(STORAGE_KEYS.onboardingDone, "true");
      } catch {
        // ignore storage errors
      }
      setScreen("home");
    },
    [authUser]
  );

  const handleLoginSuccess = useCallback(
    async (user: AuthUser) => {
      signUpInOnboardingRef.current = false;
      setAuthUser(user);
      await hydrateCloudForUser(user);
    },
    [hydrateCloudForUser]
  );

  const handleSaveEditedPreferences = useCallback(
    (nextPrefs: UserPreferences) => {
      setPreferences(nextPrefs);
      setStats((prev) => ({
        ...prev,
        dailyMinutesDone: Math.min(
          prev.dailyMinutesDone,
          nextPrefs.dailyGoalMinutes
        ),
      }));
      setScreen("profile");
    },
    []
  );

  const handleUpdatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => ({ ...prev, ...patch }));
      if (patch.dailyGoalMinutes !== undefined) {
        const nextGoal = patch.dailyGoalMinutes;
        setStats((prev) => ({
          ...prev,
          dailyMinutesDone: Math.min(prev.dailyMinutesDone, nextGoal),
        }));
      }
    },
    []
  );

  const handleLogOut = useCallback(async () => {
    clearPendingCloudSave();
    try {
      await signOutUser();
    } catch {
      // Clear local session state even if network fails
    }
    resetLocalGuestState();
  }, [clearPendingCloudSave, resetLocalGuestState]);

  const handleResetOnboarding = useCallback(() => {
    clearPendingCloudSave();
    if (authUser) {
      void signOutUser().catch(() => {});
    }
    resetLocalGuestState();
  }, [authUser, clearPendingCloudSave, resetLocalGuestState]);

  const handleCompleteSession = useCallback(
    (label: string, skill?: SkillInterest, courseId?: string) => {
      const alreadyAtGoal =
        stats.dailyMinutesDone >= preferences.dailyGoalMinutes;
      setStats((prev) => {
        const nextSkillProgress = { ...prev.skillProgress };
        if (skill) {
          nextSkillProgress[skill] = Math.min(
            100,
            (nextSkillProgress[skill] ?? 0) + 25
          );
        }
        const nextCourseProgress = { ...prev.courseProgress };
        if (courseId) {
          nextCourseProgress[courseId] = Math.min(
            100,
            (nextCourseProgress[courseId] ?? 0) + 20
          );
        }
        return {
          ...prev,
          dailyMinutesDone: Math.min(
            preferences.dailyGoalMinutes,
            prev.dailyMinutesDone + 5
          ),
          streakDays: prev.streakDays === 0 ? 1 : prev.streakDays,
          wordsLearned: prev.wordsLearned + 6,
          xp: prev.xp + 25,
          completedSessions: prev.completedSessions + 1,
          skillProgress: nextSkillProgress,
          courseProgress: nextCourseProgress,
        };
      });
      playSoftPop(preferences.soundEffectsEnabled);
      setCelebration({
        open: true,
        title: label,
        subtitle: alreadyAtGoal
          ? `Daily goal reached (${preferences.dailyGoalMinutes} / ${preferences.dailyGoalMinutes} min)! You still earned +6 new words and +25 XP.`
          : "You earned +5 daily minutes, +6 new words, and +25 XP. Keep your wings moving!",
      });
    },
    [
      preferences.dailyGoalMinutes,
      preferences.soundEffectsEnabled,
      stats.dailyMinutesDone,
    ]
  );

  const handleOpenPractice = useCallback(
    (skill: SkillInterest, from: ScreenId) => {
      setActivePracticeSkill(skill);
      setReturnScreenFromPractice(from);
      setScreen("practice");
    },
    []
  );

  const handleDispatchMessage = useCallback(
    async (text: string, switchToChat = true) => {
      const trimmed = text.trim();
      if (!trimmed || isSending || retryingId !== null) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: "user",
        text: trimmed,
      };

      setMessages((prev) => [...prev, userMsg]);
      if (switchToChat) {
        setScreen("chat");
      }

      setIsSending(true);
      try {
        const reply = await sendMessage(trimmed);
        const aiMsg: ChatMessage = {
          id: `a-${Date.now() + 1}`,
          sender: "ai",
          text: reply,
          promptForRetry: trimmed,
        };
        setMessages((prev) => [...prev, aiMsg]);
        setCredits((prev) => Math.max(0, prev - 1));
      } catch (err) {
        const errorText =
          err instanceof Error
            ? err.message
            : "Could not reach the tutor service. Please try again.";
        const errorMsg: ChatMessage = {
          id: `e-${Date.now() + 1}`,
          sender: "ai",
          text: errorText,
          isError: true,
          promptForRetry: trimmed,
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, retryingId]
  );

  const handleStartTopic = useCallback(
    (topicPrompt: string) => {
      void handleDispatchMessage(topicPrompt, true);
    },
    [handleDispatchMessage]
  );

  const handleToggleLike = useCallback(
    (id: string) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const nextLiked = !m.liked;
          if (nextLiked) {
            playSoftPop(preferences.soundEffectsEnabled);
          }
          return { ...m, liked: nextLiked };
        })
      );
    },
    [preferences.soundEffectsEnabled]
  );

  const handleRetryMessage = useCallback(
    async (aiMessageId: string) => {
      if (isSending || retryingId !== null) return;

      const targetIndex = messages.findIndex((m) => m.id === aiMessageId);
      if (targetIndex === -1) return;

      const currentText = messages[targetIndex].text;
      let basePrompt = messages[targetIndex].promptForRetry;
      if (!basePrompt) {
        for (let i = targetIndex - 1; i >= 0; i--) {
          if (messages[i].sender === "user") {
            basePrompt = messages[i].text;
            break;
          }
        }
      }
      if (!basePrompt) {
        basePrompt = `Start a fresh morning conversation check-in for ${preferences.name}.`;
      }

      const effectivePrompt = isDemoMode()
        ? `${
            DEMO_RETRY_VARIATIONS[
              retryCountRef.current % DEMO_RETRY_VARIATIONS.length
            ]
          }${basePrompt}`
        : basePrompt;
      retryCountRef.current += 1;

      setRetryingId(aiMessageId);
      try {
        let reply = await sendMessage(effectivePrompt);
        if (reply === currentText && isDemoMode()) {
          reply = await sendMessage(
            `Share a different conversation example for: ${basePrompt}`
          );
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMessageId
              ? { ...m, text: reply, isError: false, promptForRetry: basePrompt }
              : m
          )
        );
      } catch (err) {
        const errorText =
          err instanceof Error ? err.message : "Failed to regenerate reply.";
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMessageId
              ? {
                  ...m,
                  text: errorText,
                  isError: true,
                  promptForRetry: basePrompt,
                }
              : m
          )
        );
      } finally {
        setRetryingId(null);
      }
    },
    [isSending, retryingId, messages, preferences.name]
  );

  const handleResetChat = useCallback(() => {
    setMessages(INITIAL_MESSAGES);
  }, []);

  const handleClearChat = useCallback(() => {
    setMessages([]);
  }, []);

  const openPremiumFrom = useCallback((source: ScreenId) => {
    setReturnScreenFromPremium(source);
    setScreen("premium");
  }, []);

  const activeScreen: ScreenId =
    !onboardingDone && screen !== "onboarding" ? "onboarding" : screen;

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center sm:p-5 lg:p-6 relative overflow-hidden">
      {/* Subtle ambient background aurora accents */}
      <div
        className="pointer-events-none fixed -top-32 -left-24 w-96 h-96 rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(167,147,255,0.28) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-32 -right-24 w-96 h-96 rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(163,218,255,0.32) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Responsive Centered App Shell (Phone -> Tablet -> Wide Desktop) */}
      <main className="relative w-full max-w-[420px] sm:max-w-[560px] md:max-w-[680px] lg:max-w-[780px] h-[100dvh] sm:h-[min(860px,92dvh)] aurora-phone-shell sm:rounded-[36px] overflow-hidden flex flex-col">
        {authChecking ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-4">
            <div className="w-20 h-20 rounded-[28px] bg-white/95 shadow-[0_18px_45px_-12px_rgba(124,92,255,0.26)] flex items-center justify-center ring-1 ring-white">
              <ButterflyLogo size="lg" />
            </div>
            <div className="flex items-center gap-2 text-[#7C5CFF] font-semibold text-[14px]">
              <FlappingButterflyLoader />
              <span>Opening Butterfly...</span>
            </div>
          </div>
        ) : (
        <AnimatePresence mode="wait" initial={false}>
          {activeScreen === "onboarding" && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <OnboardingFlow
                key={`onboarding-${onboardingSessionId}`}
                initialPreferences={preferences}
                onAuthActive={() => {
                  signUpInOnboardingRef.current = true;
                }}
                onLoginSuccess={handleLoginSuccess}
                onComplete={handleCompleteOnboarding}
              />
            </motion.div>
          )}

          {activeScreen === "editPreferences" && (
            <motion.div
              key="editPreferences"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <OnboardingFlow
                initialPreferences={preferences}
                editOnlyMode
                onComplete={handleSaveEditedPreferences}
                onCancelEdit={() => setScreen("profile")}
              />
            </motion.div>
          )}

          {activeScreen === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <HomeScreen
                preferences={preferences}
                stats={stats}
                initialOpenCourses={openCoursesOnHome}
                onClearInitialCourses={() => setOpenCoursesOnHome(false)}
                onOpenTutor={() => setScreen("tutor")}
                onOpenProfile={() => setScreen("profile")}
                onOpenPractice={(skill) => handleOpenPractice(skill, "home")}
                onStartTopic={handleStartTopic}
                onCompleteSession={handleCompleteSession}
              />
            </motion.div>
          )}

          {activeScreen === "tutor" && (
            <motion.div
              key="tutor"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <TutorHomeScreen
                userName={preferences.name}
                targetLanguage={preferences.targetLanguage}
                credits={credits}
                onBack={() => setScreen("home")}
                onOpenChat={() => setScreen("chat")}
                onOpenPractice={(skill) => handleOpenPractice(skill, "tutor")}
                onSendMessage={(msg) => void handleDispatchMessage(msg, true)}
                onResetChat={handleResetChat}
                onUpgradeClick={() => openPremiumFrom("tutor")}
              />
            </motion.div>
          )}

          {activeScreen === "practice" && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <PracticeExerciseScreen
                skill={activePracticeSkill}
                targetLanguage={preferences.targetLanguage}
                onBack={() => setScreen(returnScreenFromPractice)}
                onComplete={(skill, label) => {
                  handleCompleteSession(label, skill);
                  setScreen(returnScreenFromPractice);
                }}
              />
            </motion.div>
          )}

          {activeScreen === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <ChatScreen
                messages={messages}
                isSending={isSending}
                retryingId={retryingId}
                credits={credits}
                targetLanguage={preferences.targetLanguage}
                userName={preferences.name}
                userAvatarUrl={preferences.avatarUrl}
                onBack={() => setScreen("tutor")}
                onSendMessage={(msg) => void handleDispatchMessage(msg, false)}
                onToggleLike={handleToggleLike}
                onRetryMessage={(id) => void handleRetryMessage(id)}
                onResetChat={handleResetChat}
                onClearChat={handleClearChat}
                onUpgradeClick={() => openPremiumFrom("chat")}
                onCompleteSession={handleCompleteSession}
              />
            </motion.div>
          )}

          {activeScreen === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <ProfileScreen
                preferences={preferences}
                signedInEmail={authUser?.email || null}
                stats={stats}
                credits={credits}
                onUpdatePreferences={handleUpdatePreferences}
                onEditInterestsPreferences={() => setScreen("editPreferences")}
                onOpenHome={() => setScreen("home")}
                onOpenTutor={() => setScreen("tutor")}
                onOpenCourses={() => {
                  setOpenCoursesOnHome(true);
                  setScreen("home");
                }}
                onOpenPremium={() => openPremiumFrom("profile")}
                onLogOut={handleLogOut}
                onResetOnboarding={handleResetOnboarding}
              />
            </motion.div>
          )}

          {activeScreen === "premium" && (
            <motion.div
              key="premium"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <PremiumScreen
                credits={credits}
                onBack={() => setScreen(returnScreenFromPremium)}
              />
            </motion.div>
          )}
        </AnimatePresence>
        )}

        {/* Completion Celebration Modal with Flying Butterflies */}
        <CompletionCelebrationModal
          open={celebration.open}
          title={celebration.title}
          subtitle={celebration.subtitle}
          onClose={() => setCelebration((prev) => ({ ...prev, open: false }))}
        />
      </main>
    </div>
  );
}
