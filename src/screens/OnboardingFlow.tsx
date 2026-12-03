import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  BookOpen,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Headphones,
  Layers,
  Loader2,
  Mic,
  PenLine,
  Sparkles,
} from "lucide-react";
import { AuroraOrb } from "../components/AuroraOrb";
import { ButterflyLogo } from "../components/ButterflyLogo";
import { ButterflyMascot } from "../components/ButterflyMascot";
import {
  AuthUser,
  continueAsGuestDemo,
  loginWithEmail,
  signUpWithEmail,
} from "../services/auth";
import {
  DailyGoalMinutes,
  ProficiencyLevel,
  SkillInterest,
  TargetLanguage,
  UserPreferences,
} from "../types/app";

interface OnboardingFlowProps {
  initialPreferences: UserPreferences;
  editOnlyMode?: boolean;
  onAuthActive?: () => void;
  onLoginSuccess?: (user: AuthUser) => Promise<void> | void;
  onComplete: (prefs: UserPreferences) => void;
  onCancelEdit?: () => void;
}

const ALL_INTERESTS: { id: SkillInterest; Icon: typeof Mic }[] = [
  { id: "Speaking", Icon: Mic },
  { id: "Listening", Icon: Headphones },
  { id: "Reading", Icon: BookOpen },
  { id: "Writing", Icon: PenLine },
  { id: "Vocabulary", Icon: Layers },
  { id: "Grammar", Icon: FileText },
];

const LANGUAGES: { id: TargetLanguage; native: string }[] = [
  { id: "English", native: "Global" },
  { id: "French", native: "Français" },
  { id: "Spanish", native: "Español" },
  { id: "German", native: "Deutsch" },
  { id: "Italian", native: "Italiano" },
  { id: "Japanese", native: "日本語" },
];

const DAILY_GOALS: DailyGoalMinutes[] = [5, 10, 15, 20];
const LEVELS: ProficiencyLevel[] = ["Beginner", "Intermediate", "Advanced"];

const INTRO_SLIDES = [
  {
    id: "tutor",
    title: "Your personal AI language tutor",
    description:
      "Chat naturally any time of day. Butterfly gently refines your phrasing and helps you sound fluent without pressure.",
  },
  {
    id: "goals",
    title: "Daily goals that grow with you",
    description:
      "Stay consistent with bite-sized 5 to 20 minute sessions and watch your daily caterpillar transform into a butterfly.",
  },
  {
    id: "pace",
    title: "Learn at your own calm pace",
    description:
      "Build practical vocabulary and conversation confidence tailored to your interests and chosen language.",
  },
] as const;

export function OnboardingFlow({
  initialPreferences,
  editOnlyMode = false,
  onAuthActive,
  onLoginSuccess,
  onComplete,
  onCancelEdit,
}: OnboardingFlowProps) {
  // Steps: 0=Welcome, 1..3=Intro(0..2), 4=Auth, 5=Interests, 6=Preferences
  const [step, setStep] = useState<number>(editOnlyMode ? 5 : 0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auth form state
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [authName, setAuthName] = useState(
    editOnlyMode && !initialPreferences.isGuest ? initialPreferences.name : ""
  );
  const [authEmail, setAuthEmail] = useState(
    editOnlyMode ? initialPreferences.email || "" : ""
  );
  const [authPassword, setAuthPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [isGuest, setIsGuest] = useState(
    editOnlyMode ? initialPreferences.isGuest : true
  );

  // Preferences state
  const [interests, setInterests] = useState<SkillInterest[]>(
    initialPreferences.interests.length > 0
      ? initialPreferences.interests
      : ["Speaking", "Vocabulary"]
  );
  const [targetLanguage, setTargetLanguage] = useState<TargetLanguage>(
    initialPreferences.targetLanguage
  );
  const [nameInput, setNameInput] = useState(
    editOnlyMode ? initialPreferences.name : ""
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<DailyGoalMinutes>(
    initialPreferences.dailyGoalMinutes
  );
  const [level, setLevel] = useState<ProficiencyLevel>(initialPreferences.level);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(
    initialPreferences.remindersEnabled
  );

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [step]);

  const toggleInterest = (item: SkillInterest) => {
    setInterests((prev) => {
      if (prev.includes(item)) {
        return prev.length > 1 ? prev.filter((i) => i !== item) : prev;
      }
      return [...prev, item];
    });
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (authLoading) return;
    setAuthError(null);
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Please enter an email and password, or continue as guest.");
      return;
    }

    setAuthLoading(true);
    try {
      if (authMode === "signup") {
        onAuthActive?.();
        const user = await signUpWithEmail({
          name: authName,
          email: authEmail,
          password: authPassword,
        });
        setIsGuest(false);
        setAuthEmail(user.email);
        setNameInput(user.name);
        setStep(5);
      } else {
        const user = await loginWithEmail({
          email: authEmail,
          password: authPassword,
        });
        setIsGuest(false);
        setAuthEmail(user.email);
        setNameInput(user.name);
        if (onLoginSuccess) {
          await onLoginSuccess(user);
        } else {
          setStep(5);
        }
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestContinue = () => {
    if (authLoading) return;
    continueAsGuestDemo();
    setIsGuest(true);
    const typedAuthName = authName.trim();
    if (typedAuthName) {
      setNameInput(typedAuthName);
    }
    setStep(5);
  };

  const handleFinish = () => {
    const cleanName =
      nameInput.trim() || authName.trim() || "Kane Williamson";
    onComplete({
      ...initialPreferences,
      name: cleanName,
      email: authEmail.trim(),
      isGuest,
      interests,
      targetLanguage,
      dailyGoalMinutes,
      level,
      remindersEnabled,
    });
  };

  const introIndex = step - 1;

  return (
    <div className="relative flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Sticky Top Header for Steps >= 1 */}
      {step > 0 && (
        <header
          className={`sticky top-0 z-30 aurora-sticky-header px-5 ${
            step === 1 ? "pt-2.5 pb-1.5" : "pt-4 pb-3"
          } grid grid-cols-[44px_1fr_auto] items-center gap-2 shrink-0 caret-transparent`}
        >
          <button
            type="button"
            onClick={() => {
              if (editOnlyMode && step === 5 && onCancelEdit) {
                onCancelEdit();
              } else {
                setStep((prev) => Math.max(0, prev - 1));
              }
            }}
            aria-label="Go back"
            className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-center gap-2">
            <ButterflyLogo size="xs" />
            <span className="text-[15px] font-bold text-[#18182B]">
              {editOnlyMode ? "Edit Preferences" : "Butterfly"}
            </span>
          </div>

          {step >= 1 && step <= 3 ? (
            <button
              type="button"
              onClick={() => setStep(4)}
              className="min-h-[44px] px-3 text-[13.5px] font-semibold text-[#7C5CFF] hover:text-[#6544EC] cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
            >
              Skip
            </button>
          ) : (
            <div className="w-11" />
          )}
        </header>
      )}

      {/* Main Scrollable Stage */}
      <div
        ref={scrollRef}
        className={`flex-1 min-h-0 overflow-y-auto phone-scroll px-5 ${
          step === 1 ? "py-1" : "py-4"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {/* STEP 0: WELCOME */}
          {step === 0 && (
            <motion.div
              key="step-welcome"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24 }}
              className="min-h-full flex flex-col items-center justify-center text-center py-6 max-w-[440px] mx-auto"
            >
              <div className="w-28 h-28 rounded-[34px] bg-white/95 shadow-[0_20px_50px_-12px_rgba(124,92,255,0.28)] flex items-center justify-center mb-7 ring-1 ring-white">
                <ButterflyLogo size="xl" />
              </div>

              <h1 className="text-[32px] sm:text-[36px] font-extrabold text-[#18182B] tracking-tight">
                Butterfly
              </h1>

              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#63627E] mt-3 max-w-[320px]">
                Gentle daily language practice. Build speaking fluency and
                vocabulary with your aurora AI companion.
              </p>

              <div className="w-full mt-10 space-y-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full min-h-[52px] rounded-[24px] aurora-btn-primary text-white font-bold text-[15.5px] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            </motion.div>
          )}

          {/* STEPS 1..3: SWIPEABLE INTRO SCREENS */}
          {step >= 1 && step <= 3 && (
            <motion.div
              key={`step-intro-${step}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.24 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55) {
                  setStep((prev) => Math.min(4, prev + 1));
                } else if (info.offset.x > 55) {
                  setStep((prev) => Math.max(1, prev - 1));
                }
              }}
              className={`min-h-full flex flex-col items-center justify-center text-center max-w-[440px] mx-auto cursor-grab active:cursor-grabbing ${
                introIndex === 0 ? "py-0" : "py-4"
              }`}
            >
              {/* Feature Visual */}
              <div
                className={`flex items-center justify-center ${
                  introIndex === 0 ? "mb-3 min-h-0" : "mb-7 min-h-[190px]"
                }`}
              >
                {introIndex === 0 && (
                  <AuroraOrb
                    size="lg"
                    className="!w-[84px] !h-[84px] sm:!w-[136px] sm:!h-[136px]"
                  />
                )}

                {introIndex === 1 && (
                  <div className="aurora-glass-card rounded-[28px] p-5 flex items-center gap-4 text-left w-full max-w-[340px]">
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-bold text-[#18182B]">
                        Daily Goal
                      </p>
                      <p className="text-[13px] font-bold text-[#7C5CFF] mt-1 tabular-nums">
                        15 / 20 min
                      </p>
                      <div className="h-2.5 w-full rounded-full bg-[#EEEBFF] mt-2 overflow-hidden">
                        <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#B5A0FF] via-[#8E73FF] to-[#7C5CFF]" />
                      </div>
                      <p className="text-[12px] text-[#7C7B96] mt-2">
                        Small steps every day
                      </p>
                    </div>
                    <ButterflyMascot />
                  </div>
                )}

                {introIndex === 2 && (
                  <div className="w-full max-w-[330px] space-y-3 text-left">
                    <div className="aurora-glass-card rounded-[22px] p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-bold text-[#18182B]">
                          Serene
                        </p>
                        <p className="text-[12.5px] text-[#6E6D89]">
                          Calm, peaceful, and untroubled
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-[#F2EEFF] text-[#7C5CFF] flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="aurora-glass-card rounded-[22px] p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-bold text-[#18182B]">
                          Bonjour, un café crème
                        </p>
                        <p className="text-[12.5px] text-[#6E6D89]">
                          French Lesson 7 · Café phrases
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-[#FFF3EA] text-[#FF8C42] flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <h2
                className={`font-extrabold text-[#18182B] tracking-tight leading-snug ${
                  introIndex === 0
                    ? "text-[20px] sm:text-[26px]"
                    : "text-[23px] sm:text-[26px]"
                }`}
              >
                {INTRO_SLIDES[introIndex].title}
              </h2>
              <p
                className={`text-[#63627E] max-w-[330px] ${
                  introIndex === 0
                    ? "text-[13.5px] sm:text-[14.5px] leading-[1.48] mt-1.5"
                    : "text-[14.5px] leading-[1.6] mt-2.5 max-w-[340px]"
                }`}
              >
                {INTRO_SLIDES[introIndex].description}
              </p>

              {/* Progress Dots */}
              <div
                className={`flex items-center justify-center gap-2 ${
                  introIndex === 0 ? "mt-3" : "mt-7"
                }`}
              >
                {INTRO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setStep(idx + 1)}
                    aria-label={`Intro slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === introIndex
                        ? "w-7 bg-[#7C5CFF]"
                        : "w-2.5 bg-[#D9D4F5] hover:bg-[#B8AEF0]"
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 4: SIGN UP / LOGIN */}
          {step === 4 && (
            <motion.div
              key="step-auth"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.24 }}
              className="max-w-[440px] mx-auto py-2 space-y-4"
            >
              <div className="text-center">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5B3FD9] text-[12px] font-semibold">
                  Sign up or log in with your email
                </span>
                <h2 className="text-[23px] font-extrabold text-[#18182B] mt-3">
                  {authMode === "signup"
                    ? "Create your learning profile"
                    : "Welcome back"}
                </h2>
                <p className="text-[14px] text-[#6E6D89] mt-1">
                  Personalize your daily practice or jump right in as a guest.
                </p>
              </div>

              {/* Segmented Mode Switch */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-white/80 ring-1 ring-[#EAE6FB]">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    setAuthMode("signup");
                    setAuthError(null);
                  }}
                  className={`min-h-[44px] rounded-xl text-[14px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                    authMode === "signup"
                      ? "aurora-btn-primary text-white"
                      : "text-[#63627E] hover:text-[#18182B]"
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError(null);
                  }}
                  className={`min-h-[44px] rounded-xl text-[14px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                    authMode === "login"
                      ? "aurora-btn-primary text-white"
                      : "text-[#63627E] hover:text-[#18182B]"
                  }`}
                >
                  Login
                </button>
              </div>

              <form
                onSubmit={(e) => void handleAuthSubmit(e)}
                className="aurora-glass-card rounded-[26px] p-5 space-y-3.5"
              >
                {authMode === "signup" && (
                  <div>
                    <label className="block text-[13px] font-semibold text-[#3C3B57] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={authName}
                      disabled={authLoading}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="e.g. Kane Williamson"
                      className="w-full min-h-[46px] rounded-2xl bg-[#F7F6FC] px-4 text-[14px] text-[#18182B] placeholder:text-[#9897B2] ring-1 ring-[#EAE6FA] focus:outline-none focus:ring-2 focus:ring-[#7C5CFF] disabled:opacity-60"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-semibold text-[#3C3B57] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={authEmail}
                    disabled={authLoading}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[46px] rounded-2xl bg-[#F7F6FC] px-4 text-[14px] text-[#18182B] placeholder:text-[#9897B2] ring-1 ring-[#EAE6FA] focus:outline-none focus:ring-2 focus:ring-[#7C5CFF] disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#3C3B57] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={authPassword}
                      disabled={authLoading}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={
                        authMode === "signup"
                          ? "Create a password (min 6 characters)"
                          : "Enter your password"
                      }
                      className="w-full min-h-[46px] rounded-2xl bg-[#F7F6FC] pl-4 pr-12 text-[14px] text-[#18182B] placeholder:text-[#9897B2] ring-1 ring-[#EAE6FA] focus:outline-none focus:ring-2 focus:ring-[#7C5CFF] disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center text-[#7C7B96] hover:text-[#7C5CFF] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="text-[13px] font-medium text-[#DC2626] bg-[#FFF5F5] rounded-xl px-3 py-2 ring-1 ring-[#FECACA]"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-[48px] rounded-2xl aurora-btn-primary text-white font-bold text-[14.5px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer mt-1 disabled:opacity-70"
                >
                  {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {authLoading
                      ? authMode === "signup"
                        ? "Creating account..."
                        : "Logging in..."
                      : authMode === "signup"
                        ? "Create Account"
                        : "Log In"}
                  </span>
                </button>
              </form>

              <button
                type="button"
                disabled={authLoading}
                onClick={handleGuestContinue}
                className="w-full min-h-[48px] rounded-2xl bg-white/90 text-[#18182B] font-bold text-[14.5px] ring-1 ring-[#E4DFFA] hover:bg-[#F5F2FF] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
              >
                Continue as Guest
              </button>
            </motion.div>
          )}

          {/* STEP 5: SELECT YOUR INTERESTS */}
          {step === 5 && (
            <motion.div
              key="step-interests"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.24 }}
              className="max-w-[520px] mx-auto pt-2 pb-32 space-y-5"
            >
              <div>
                <h2 className="text-[23px] font-extrabold text-[#18182B] tracking-tight">
                  Select Your Interests
                </h2>
                <p className="text-[14px] text-[#6E6D89] mt-1">
                  Pick the skills you want Butterfly to prioritize on your Home
                  dashboard.
                </p>
              </div>

              <div>
                <p className="text-[13px] font-bold text-[#3C3B57] mb-2.5">
                  Practice Focus
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ALL_INTERESTS.map(({ id, Icon }) => {
                    const selected = interests.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleInterest(id)}
                        className={`min-h-[50px] px-3.5 py-3 rounded-[20px] flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                          selected
                            ? "aurora-btn-primary text-white"
                            : "bg-white/95 text-[#18182B] ring-1 ring-[#ECE8FB] hover:bg-[#F7F4FF]"
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px] shrink-0" />
                        <span className="text-[14px] font-semibold">
                          {id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[13px] font-bold text-[#3C3B57] mb-2.5 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#7C5CFF]" />
                  <span>Target Language</span>
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {LANGUAGES.map((lang) => {
                    const selected = targetLanguage === lang.id;
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setTargetLanguage(lang.id)}
                        className={`min-h-[52px] px-3.5 py-2.5 rounded-[20px] flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                          selected
                            ? "bg-[#EFEAFF] text-[#4E34CC] ring-2 ring-[#7C5CFF]"
                            : "bg-white/95 text-[#18182B] ring-1 ring-[#ECE8FB] hover:bg-[#F7F4FF]"
                        }`}
                      >
                        <div>
                          <p className="text-[14px] font-bold leading-tight">
                            {lang.id}
                          </p>
                          <p className="text-[12px] text-[#7C7B96]">
                            {lang.native}
                          </p>
                        </div>
                        {selected && (
                          <Check className="w-4 h-4 text-[#7C5CFF] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 6: CHOOSE YOUR PREFERENCES */}
          {step === 6 && (
            <motion.div
              key="step-preferences"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.24 }}
              className="max-w-[520px] mx-auto pt-2 pb-32 space-y-5"
            >
              <div>
                <h2 className="text-[23px] font-extrabold text-[#18182B] tracking-tight">
                  Choose Your Preferences
                </h2>
                <p className="text-[14px] text-[#6E6D89] mt-1">
                  Customize your greeting, daily target, and difficulty level.
                </p>
              </div>

              <div className="aurora-glass-card rounded-[26px] p-5 space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-[13px] font-bold text-[#3C3B57] mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Kane Williamson"
                    className="w-full min-h-[46px] rounded-2xl bg-[#F7F6FC] px-4 text-[14px] font-medium text-[#18182B] placeholder:text-[#9897B2] ring-1 ring-[#EAE6FA] focus:outline-none focus:ring-2 focus:ring-[#7C5CFF]"
                  />
                </div>

                {/* Daily Goal */}
                <div>
                  <p className="text-[13px] font-bold text-[#3C3B57] mb-2">
                    Daily Goal
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {DAILY_GOALS.map((mins) => {
                      const active = dailyGoalMinutes === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setDailyGoalMinutes(mins)}
                          className={`min-h-[46px] rounded-2xl text-[14px] font-bold tabular-nums transition-all cursor-pointer ${
                            active
                              ? "aurora-btn-primary text-white"
                              : "bg-[#F6F5FC] text-[#3C3B57] hover:bg-[#EFEAFF]"
                          }`}
                        >
                          {`${mins} min`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Level */}
                <div>
                  <p className="text-[13px] font-bold text-[#3C3B57] mb-2">
                    Current Level
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {LEVELS.map((lvl) => {
                      const active = level === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setLevel(lvl)}
                          className={`min-h-[46px] px-2 rounded-2xl text-[13.5px] font-bold transition-all cursor-pointer ${
                            active
                              ? "bg-[#EFEAFF] text-[#5B3FD9] ring-2 ring-[#7C5CFF]"
                              : "bg-[#F6F5FC] text-[#3C3B57] hover:bg-[#EFEAFF]"
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Reminder Toggle */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#F2EEFF] text-[#7C5CFF] flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#18182B]">
                        Daily Reminders
                      </p>
                      <p className="text-[12.5px] text-[#7C7B96]">
                        Gentle nudge to protect your streak
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={remindersEnabled}
                    aria-label="Toggle daily reminders"
                    onClick={() => setRemindersEnabled((prev) => !prev)}
                    className={`relative w-13 h-8 rounded-full transition-colors cursor-pointer shrink-0 ${
                      remindersEnabled ? "bg-[#7C5CFF]" : "bg-[#DCD9EC]"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                        remindersEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fixed Bottom Primary Action Bar for Intro (1-3), Interests (5), Preferences (6) */}
      {(step >= 1 && step <= 3) || step === 5 || step === 6 ? (
        <footer
          className={`shrink-0 z-20 px-5 ${
            step === 1 ? "pt-2 pb-4" : "pt-3 pb-5"
          } aurora-sticky-header border-t border-white/70`}
        >
          <div className="max-w-[440px] mx-auto">
            {step >= 1 && step <= 3 && (
              <button
                type="button"
                onClick={() => setStep((prev) => prev + 1)}
                className="w-full min-h-[50px] rounded-[24px] aurora-btn-primary text-white font-bold text-[15px] active:scale-[0.98] transition-all cursor-pointer"
              >
                Next
              </button>
            )}

            {step === 5 && (
              <button
                type="button"
                onClick={() => setStep(6)}
                className="w-full min-h-[50px] rounded-[24px] aurora-btn-primary text-white font-bold text-[15px] active:scale-[0.98] transition-all cursor-pointer"
              >
                Continue
              </button>
            )}

            {step === 6 && (
              <button
                type="button"
                onClick={handleFinish}
                className="w-full min-h-[50px] rounded-[24px] aurora-btn-primary text-white font-bold text-[15px] active:scale-[0.98] transition-all cursor-pointer"
              >
                {editOnlyMode ? "Save Preferences" : "Start Learning"}
              </button>
            )}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
