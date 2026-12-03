import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  Award,
  Bell,
  BookOpen,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Flame,
  Lock,
  LogOut,
  Pencil,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Avatar } from "../components/Avatar";
import { BottomNavBar } from "../components/BottomNavBar";
import { ButterflyLogo } from "../components/ButterflyLogo";
import {
  DailyGoalMinutes,
  ProgressStats,
  UserPreferences,
} from "../types/app";

interface ProfileScreenProps {
  preferences: UserPreferences;
  signedInEmail?: string | null;
  stats: ProgressStats;
  credits: number;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onEditInterestsPreferences: () => void;
  onOpenHome: () => void;
  onOpenTutor: () => void;
  onOpenCourses: () => void;
  onOpenPremium: () => void;
  onLogOut: () => Promise<void> | void;
  onResetOnboarding: () => void;
}

const DAILY_GOALS: DailyGoalMinutes[] = [5, 10, 15, 20];

async function readAvatarAsDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });

  // Resize large photos cleanly so they always fit within localStorage quota
  if (file.size <= 140 * 1024) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function ProfileScreen({
  preferences,
  signedInEmail,
  stats,
  credits,
  onUpdatePreferences,
  onEditInterestsPreferences,
  onOpenHome,
  onOpenTutor,
  onOpenCourses,
  onOpenPremium,
  onLogOut,
  onResetOnboarding,
}: ProfileScreenProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(preferences.name);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const resolvedEmail = (signedInEmail || preferences.email || "").trim();
  const isSignedIn = !preferences.isGuest && resolvedEmail.length > 0;

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setNameDraft(preferences.name);
  }, [preferences.name]);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Please choose an image file.");
      return;
    }
    try {
      setAvatarError(null);
      const dataUrl = await readAvatarAsDataUrl(file);
      onUpdatePreferences({ avatarUrl: dataUrl });
    } catch {
      setAvatarError("Could not load that image. Please try another file.");
    }
  };

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    onUpdatePreferences({ name: trimmed });
    setEditingName(false);
  };

  const dailyGoalReached = stats.dailyMinutesDone >= preferences.dailyGoalMinutes;

  const badges = [
    {
      id: "first-flutter",
      title: "First Flutter",
      desc: "Started your journey",
      earned: stats.completedSessions > 0,
    },
    {
      id: "chrysalis-streak",
      title: "Chrysalis Streak",
      desc: "7+ days in a row",
      earned: stats.streakDays >= 7,
    },
    {
      id: "daily-bloom",
      title: "Daily Bloom",
      desc: "Hit 100% daily goal",
      earned: dailyGoalReached && stats.completedSessions > 0,
    },
    {
      id: "aurora-speaker",
      title: "Aurora Speaker",
      desc: "Completed speaking practice",
      earned: (stats.skillProgress?.Speaking ?? 0) > 0,
    },
    {
      id: "word-monarch",
      title: "Word Monarch",
      desc: "Learn 250 words",
      earned: stats.wordsLearned >= 250,
    },
    {
      id: "polyglot-wings",
      title: "Polyglot Wings",
      desc: "Master 30-day streak",
      earned: stats.streakDays >= 30,
    },
  ];

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Scrollable Content */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto phone-scroll pb-36"
      >
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 aurora-sticky-header px-5 pt-4 pb-3 flex items-center justify-between caret-transparent">
          <div className="flex items-center gap-2">
            <ButterflyLogo size="xs" />
            <h1 className="text-[17px] font-bold text-[#18182B]">Profile</h1>
          </div>
          <span className="text-[12.5px] font-semibold text-[#7C5CFF]">
            {preferences.targetLanguage} · {preferences.level}
          </span>
        </header>

        <div className="px-5 pt-2 space-y-5">
          {/* Identity Card with Editable Avatar & Display Name */}
          <section className="aurora-glass-card rounded-[26px] p-5">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleAvatarChange(e)}
                  aria-label="Upload profile photo"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label="Change profile photo"
                  title="Change profile photo"
                  className="relative rounded-full cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] focus-visible:ring-offset-2"
                >
                  <Avatar
                    src={preferences.avatarUrl}
                    name={preferences.name}
                    sizeClass="w-16 h-16"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#7C5CFF] text-white ring-2 ring-white shadow-md flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Camera className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              <div className="min-w-0 flex-1">
                {editingName ? (
                  <form onSubmit={handleSaveName} className="space-y-2">
                    <input
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      placeholder="Your name"
                      aria-label="Display name"
                      autoFocus
                      className="w-full min-h-[42px] rounded-xl bg-[#F7F6FC] px-3 text-[15px] font-bold text-[#18182B] ring-1 ring-[#D9CEFF] focus:outline-none focus:ring-2 focus:ring-[#7C5CFF]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={!nameDraft.trim()}
                        className="min-h-[36px] px-3.5 rounded-xl aurora-btn-primary text-[12.5px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNameDraft(preferences.name);
                          setEditingName(false);
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-[#F4F2FA] text-[#5C5B75] text-[12.5px] font-semibold flex items-center gap-1 hover:bg-[#EAE6FA] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-[18px] font-extrabold text-[#18182B] leading-snug truncate">
                      {preferences.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(preferences.name);
                        setEditingName(true);
                      }}
                      aria-label="Edit name"
                      title="Edit name"
                      className="w-8 h-8 rounded-full bg-[#F4F0FF] text-[#7C5CFF] hover:bg-[#EAE3FF] flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <p className="text-[13px] font-medium text-[#6E6D89] mt-0.5">
                  {`${preferences.level} · Learning ${preferences.targetLanguage}`}
                </p>
                <p className="text-[12px] text-[#7C5CFF] font-semibold mt-1 truncate">
                  {isSignedIn ? resolvedEmail : "Guest mode"}
                </p>
              </div>
            </div>

            {avatarError && (
              <p className="text-[12.5px] font-medium text-[#DC2626] mt-2.5">
                {avatarError}
              </p>
            )}
          </section>

          {/* Stats Row */}
          <section aria-label="Learning statistics" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="aurora-glass-card rounded-[22px] p-3.5 text-center">
              <div className="w-8 h-8 rounded-full bg-[#FFF3EA] text-[#FF8C42] flex items-center justify-center mx-auto mb-1.5">
                <Flame className="w-4 h-4" />
              </div>
              <p className="text-[18px] font-extrabold text-[#18182B] tabular-nums">
                {stats.streakDays}
              </p>
              <p className="text-[12px] font-medium text-[#7C7B96]">
                Day Streak
              </p>
            </div>

            <div className="aurora-glass-card rounded-[22px] p-3.5 text-center">
              <div className="w-8 h-8 rounded-full bg-[#E9FAF2] text-[#2EC486] flex items-center justify-center mx-auto mb-1.5">
                <BookOpen className="w-4 h-4" />
              </div>
              <p className="text-[18px] font-extrabold text-[#18182B] tabular-nums">
                {stats.wordsLearned}
              </p>
              <p className="text-[12px] font-medium text-[#7C7B96]">
                Words Learned
              </p>
            </div>

            <div className="aurora-glass-card rounded-[22px] p-3.5 text-center">
              <div className="w-8 h-8 rounded-full bg-[#ECF5FF] text-[#3B9EFF] flex items-center justify-center mx-auto mb-1.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-[18px] font-extrabold text-[#18182B] tabular-nums">
                {Math.min(stats.dailyMinutesDone, preferences.dailyGoalMinutes)}m
              </p>
              <p className="text-[12px] font-medium text-[#7C7B96]">
                Minutes Today
              </p>
            </div>

            <div className="aurora-glass-card rounded-[22px] p-3.5 text-center">
              <div className="w-8 h-8 rounded-full bg-[#F2EEFF] text-[#7C5CFF] flex items-center justify-center mx-auto mb-1.5">
                <Award className="w-4 h-4" />
              </div>
              <p className="text-[18px] font-extrabold text-[#18182B] tabular-nums">
                {stats.xp}
              </p>
              <p className="text-[12px] font-medium text-[#7C7B96]">
                Total XP
              </p>
            </div>
          </section>

          {/* Credits / Upgrade Card */}
          <button
            type="button"
            onClick={onOpenPremium}
            className="w-full aurora-premium-card rounded-[26px] p-5 text-left text-white hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/18 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[15.5px] font-extrabold">
                  Butterfly Premium
                </h3>
                <p className="text-[12.5px] text-white/85 mt-0.5 tabular-nums">
                  {`${credits} credits remaining · Unlock unlimited AI tutor`}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white shrink-0" />
          </button>

          {/* Butterfly Achievements / Badges */}
          <section className="aurora-glass-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-[15.5px] font-bold text-[#18182B]">
                Butterfly Badges
              </h3>
              <span className="text-[12px] font-semibold text-[#7C5CFF] tabular-nums">
                {`${badges.filter((b) => b.earned).length} / ${badges.length} earned`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3 border transition-colors ${
                    badge.earned
                      ? "bg-[#F7F4FF] border-[#E3DCFE]"
                      : "bg-[#F7F7FA] border-[#ECEBF3] opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    {badge.earned ? (
                      <ButterflyLogo size="xs" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-[#E8E6F2] text-[#8E8DA7] flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <span
                      className={`text-[12px] font-semibold ${
                        badge.earned ? "text-[#7C5CFF]" : "text-[#8E8DA7]"
                      }`}
                    >
                      {badge.earned ? "Earned" : "Locked"}
                    </span>
                  </div>
                  <p className="text-[13.5px] font-bold text-[#18182B] leading-tight">
                    {badge.title}
                  </p>
                  <p className="text-[12px] text-[#6E6D89] mt-0.5 leading-snug">
                    {badge.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* My Interests & Preferences Summary */}
          <section className="aurora-glass-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15.5px] font-bold text-[#18182B]">
                My Interests &amp; Preferences
              </h3>
              <button
                type="button"
                onClick={onEditInterestsPreferences}
                className="min-h-[44px] px-3 rounded-xl text-[13px] font-bold text-[#7C5CFF] hover:bg-[#F2EEFF] flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <div className="space-y-2.5 text-[14px]">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6E6D89]">Focus Skills</span>
                <span className="font-semibold text-[#18182B] text-right">
                  {preferences.interests.join(", ")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6E6D89]">Target Language</span>
                <span className="font-semibold text-[#18182B]">
                  {preferences.targetLanguage}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6E6D89]">Proficiency Level</span>
                <span className="font-semibold text-[#18182B]">
                  {preferences.level}
                </span>
              </div>
            </div>
          </section>

          {/* Settings Section */}
          <section className="aurora-glass-card rounded-[26px] p-5 space-y-4">
            <h3 className="text-[15.5px] font-bold text-[#18182B]">
              Settings
            </h3>

            {/* Sound Effects Toggle (defaults OFF) */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#F2EEFF] text-[#7C5CFF] flex items-center justify-center shrink-0">
                  {preferences.soundEffectsEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#18182B]">
                    Sound Effects
                  </p>
                  <p className="text-[12.5px] text-[#6E6D89]">
                    Soft pop on completions &amp; likes
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={preferences.soundEffectsEnabled}
                aria-label="Toggle sound effects"
                onClick={() =>
                  onUpdatePreferences({
                    soundEffectsEnabled: !preferences.soundEffectsEnabled,
                  })
                }
                className={`relative w-13 h-8 rounded-full transition-colors cursor-pointer shrink-0 ${
                  preferences.soundEffectsEnabled
                    ? "bg-[#7C5CFF]"
                    : "bg-[#DCD9EC]"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                    preferences.soundEffectsEnabled
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Daily Reminders Toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#ECF5FF] text-[#3B9EFF] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#18182B]">
                    Daily Reminders
                  </p>
                  <p className="text-[12.5px] text-[#6E6D89]">
                    Keep your streak alive every morning
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={preferences.remindersEnabled}
                aria-label="Toggle daily reminders"
                onClick={() =>
                  onUpdatePreferences({
                    remindersEnabled: !preferences.remindersEnabled,
                  })
                }
                className={`relative w-13 h-8 rounded-full transition-colors cursor-pointer shrink-0 ${
                  preferences.remindersEnabled ? "bg-[#7C5CFF]" : "bg-[#DCD9EC]"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                    preferences.remindersEnabled
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Daily Goal Quick Edit */}
            <div className="pt-1">
              <p className="text-[13px] font-bold text-[#3C3B57] mb-2">
                Daily Goal Target
              </p>
              <div className="grid grid-cols-4 gap-2">
                {DAILY_GOALS.map((mins) => {
                  const active = preferences.dailyGoalMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() =>
                        onUpdatePreferences({ dailyGoalMinutes: mins })
                      }
                      className={`min-h-[44px] rounded-2xl text-[13.5px] font-bold tabular-nums transition-all cursor-pointer ${
                        active
                          ? "aurora-btn-primary !shadow-sm"
                          : "bg-[#F6F5FC] text-[#3C3B57] hover:bg-[#EFEAFF]"
                      }`}
                    >
                      {`${mins} min`}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Reset Onboarding & (if signed in) Log Out */}
          <div
            className={`grid grid-cols-1 ${
              isSignedIn ? "sm:grid-cols-2" : ""
            } gap-3`}
          >
            <button
              type="button"
              onClick={onResetOnboarding}
              className="min-h-[48px] rounded-[22px] bg-white/95 text-[#4B3B96] font-bold text-[14px] ring-1 ring-[#E5DFFA] hover:bg-[#F4F0FF] flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Onboarding</span>
            </button>

            {isSignedIn && (
              <button
                type="button"
                disabled={loggingOut}
                onClick={async () => {
                  setLoggingOut(true);
                  try {
                    await onLogOut();
                  } finally {
                    setLoggingOut(false);
                  }
                }}
                className="min-h-[48px] rounded-[22px] bg-white/95 text-[#DC2626] font-bold text-[14px] ring-1 ring-[#FECACA] hover:bg-[#FFF5F5] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />
                <span>{loggingOut ? "Logging out..." : "Log out"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar (5-column layout, centered AI Assistant FAB) */}
      <BottomNavBar
        activeTab="profile"
        onHome={onOpenHome}
        onTutor={onOpenTutor}
        onCourses={onOpenCourses}
        onProfile={() => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
      />
    </div>
  );
}
