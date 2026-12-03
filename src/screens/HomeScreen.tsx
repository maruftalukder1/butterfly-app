import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  FileText,
  Headphones,
  Layers,
  Mic,
  PenLine,
  X,
} from "lucide-react";
import { Avatar } from "../components/Avatar";
import { BottomNavBar } from "../components/BottomNavBar";
import { ButterflyLogo } from "../components/ButterflyLogo";
import {
  ButterflyMascot,
  GoalMetamorphosisBanner,
} from "../components/ButterflyMascot";
import { ProgressRing } from "../components/ProgressRing";
import {
  FRENCH_THUMBNAIL_URL,
  ProgressStats,
  SkillInterest,
  UserPreferences,
  USER_PROFILE,
} from "../types/app";

interface HomeScreenProps {
  preferences: UserPreferences;
  stats: ProgressStats;
  initialOpenCourses?: boolean;
  onClearInitialCourses?: () => void;
  onOpenTutor: () => void;
  onOpenProfile: () => void;
  onOpenPractice: (skill: SkillInterest) => void;
  onStartTopic: (prompt: string) => void;
  onCompleteSession: (
    label: string,
    skill?: SkillInterest,
    courseId?: string
  ) => void;
}

interface PracticeCardItem {
  id: string;
  skill: SkillInterest;
  title: string;
  duration: string;
  gradientStart: string;
  color: string;
  trackColor: string;
  iconBg: string;
  iconColor: string;
  Icon: typeof Mic;
}

const ALL_PRACTICE_ITEMS: PracticeCardItem[] = [
  {
    id: "speaking",
    skill: "Speaking",
    title: "Speaking",
    duration: "10-15 Min",
    gradientStart: "#B09BFF",
    color: "#7C5CFF",
    trackColor: "#EFEAFF",
    iconBg: "bg-[#F2EEFF]",
    iconColor: "text-[#7C5CFF]",
    Icon: Mic,
  },
  {
    id: "listening",
    skill: "Listening",
    title: "Listening",
    duration: "10-15 Min",
    gradientStart: "#6AE8B6",
    color: "#2EC486",
    trackColor: "#E4F7EE",
    iconBg: "bg-[#E9FAF2]",
    iconColor: "text-[#2EC486]",
    Icon: Headphones,
  },
  {
    id: "reading",
    skill: "Reading",
    title: "Reading",
    duration: "15-20 Min",
    gradientStart: "#FFB782",
    color: "#FF8C42",
    trackColor: "#FFEDE0",
    iconBg: "bg-[#FFF3EA]",
    iconColor: "text-[#FF8C42]",
    Icon: BookOpen,
  },
  {
    id: "writing",
    skill: "Writing",
    title: "Writing",
    duration: "20-25 Min",
    gradientStart: "#7BC1FF",
    color: "#3B9EFF",
    trackColor: "#E5F1FF",
    iconBg: "bg-[#ECF5FF]",
    iconColor: "text-[#3B9EFF]",
    Icon: PenLine,
  },
  {
    id: "vocabulary",
    skill: "Vocabulary",
    title: "Vocabulary",
    duration: "10-12 Min",
    gradientStart: "#C2A1FF",
    color: "#9B6BFF",
    trackColor: "#F2ECFF",
    iconBg: "bg-[#F5F0FF]",
    iconColor: "text-[#9B6BFF]",
    Icon: Layers,
  },
  {
    id: "grammar",
    skill: "Grammar",
    title: "Grammar",
    duration: "12-15 Min",
    gradientStart: "#5EE2D2",
    color: "#14B8A6",
    trackColor: "#E6FAF7",
    iconBg: "bg-[#E8FBF8]",
    iconColor: "text-[#14B8A6]",
    Icon: FileText,
  },
];

interface CourseItem {
  id: string;
  title: string;
  lesson: string;
  accent: string;
  prompt: string;
}

const ALL_COURSES: CourseItem[] = [
  {
    id: "french-beginners",
    title: "French For Beginners",
    lesson: "Lesson 7 . At The Café",
    accent: "#7C5CFF",
    prompt: "Let's practice French Lesson 7: ordering at a Parisian café!",
  },
  {
    id: "daily-fluency",
    title: "Daily Conversation Fluency",
    lesson: "Lesson 4 . Morning Routines",
    accent: "#3B9EFF",
    prompt: "Help me build daily English speaking fluency with natural expressions.",
  },
  {
    id: "business-english",
    title: "Business English Essentials",
    lesson: "Lesson 2 . Clear Emails",
    accent: "#2EC486",
    prompt: "Help me write polite and concise professional emails in English.",
  },
  {
    id: "pronunciation",
    title: "Pronunciation & Rhythm",
    lesson: "Lesson 5 . Natural Stress",
    accent: "#FF8C42",
    prompt: "Help me practice natural sentence stress and pronunciation rhythm.",
  },
];

export function HomeScreen({
  preferences,
  stats,
  initialOpenCourses = false,
  onClearInitialCourses,
  onOpenTutor,
  onOpenProfile,
  onOpenPractice,
  onStartTopic,
  onCompleteSession,
}: HomeScreenProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [activeSheet, setActiveSheet] = useState<
    null | "notifications" | "practice" | "courses"
  >(initialOpenCourses ? "courses" : null);
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);

  const cappedMinutes = Math.min(
    stats.dailyMinutesDone,
    preferences.dailyGoalMinutes
  );
  const goalPct = Math.min(
    100,
    Math.round((cappedMinutes / preferences.dailyGoalMinutes) * 100)
  );
  const [animatedGoalPct, setAnimatedGoalPct] = useState(0);
  const [animatedCoursePct, setAnimatedCoursePct] = useState(0);

  // Real personalization: selected interests appear first in Quick Practice
  const prioritizedPractice = useMemo(() => {
    const selectedSet = new Set(preferences.interests);
    const sorted = [...ALL_PRACTICE_ITEMS].sort((a, b) => {
      const aSelected = selectedSet.has(a.skill) ? 0 : 1;
      const bSelected = selectedSet.has(b.skill) ? 0 : 1;
      return aSelected - bSelected;
    });
    return sorted.slice(0, 4);
  }, [preferences.interests]);

  const featuredCourse = useMemo(() => {
    if (preferences.targetLanguage === "French") {
      return ALL_COURSES[0];
    }
    return {
      ...ALL_COURSES[0],
      title: `${preferences.targetLanguage} For ${preferences.level}s`,
      lesson: "Lesson 7 . At The Café",
      prompt: `Let's practice ${preferences.targetLanguage} (${preferences.level}) Lesson 7: ordering at a café!`,
    };
  }, [preferences.targetLanguage, preferences.level]);

  const featuredCoursePct = stats.courseProgress?.[featuredCourse.id] ?? 0;

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    if (initialOpenCourses && onClearInitialCourses) {
      onClearInitialCourses();
    }
  }, [initialOpenCourses, onClearInitialCourses]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setAnimatedGoalPct(goalPct);
      setAnimatedCoursePct(featuredCoursePct);
    });
    return () => cancelAnimationFrame(raf);
  }, [goalPct, featuredCoursePct]);

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Scrollable Main Content */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto phone-scroll pb-36"
      >
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 aurora-sticky-header px-5 pt-5 pb-3 flex items-center justify-between gap-3 caret-transparent">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              src={preferences.avatarUrl}
              name={preferences.name}
              sizeClass="w-11 h-11"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-[12px] font-medium text-[#7C7B96] leading-tight">
                  {USER_PROFILE.greeting}
                </p>
                <ButterflyLogo size="xs" className="!w-3.5 !h-3.5" />
              </div>
              <h1 className="text-[16px] font-bold text-[#18182B] truncate leading-snug">
                {preferences.name}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveSheet(
                activeSheet === "notifications" ? null : "notifications"
              )
            }
            aria-label="Notifications"
            className="relative w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#1B1A33] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <Bell className="w-[19px] h-[19px]" />
          </button>
        </header>

        <div className="px-5 pt-2 space-y-5">
          {/* Your Daily Goals Card with Butterfly Mascot */}
          <section
            aria-label="Your Daily Goals"
            className="aurora-glass-card rounded-[28px] p-5 relative overflow-hidden"
          >
            <div
              className="absolute -right-8 -top-10 w-40 h-40 rounded-full opacity-45 blur-2xl pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(168,144,255,0.45) 0%, rgba(162,217,255,0.25) 60%, transparent 100%)",
              }}
            />

            <div className="relative flex items-center justify-between gap-3.5">
              <div className="flex-1 min-w-0">
                <h2 className="text-[16px] sm:text-[17px] font-bold text-[#18182B] tracking-tight">
                  Your Daily Goals
                </h2>

                <div className="flex items-baseline justify-between mt-3 mb-1.5">
                  <span className="text-[14px] font-bold text-[#18182B] tabular-nums">
                    {`${cappedMinutes} / ${preferences.dailyGoalMinutes} min`}
                  </span>
                  <span className="text-[13.5px] font-bold text-[#7C5CFF] tabular-nums">
                    {goalPct}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 w-full rounded-full bg-[#EEEBFF] overflow-hidden shadow-[inset_0_1px_2px_rgba(124,92,255,0.08)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B5A0FF] via-[#8E73FF] to-[#7C5CFF] shadow-[0_2px_8px_rgba(124,92,255,0.3)]"
                    style={{
                      width: `${animatedGoalPct}%`,
                      transition:
                        "width 850ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                </div>

                <p className="text-[12px] leading-[1.45] text-[#6E6D89] mt-3 pr-1">
                  Small progress every day leads to big results
                </p>
              </div>

              <ButterflyMascot />
            </div>

            {/* Caterpillar -> Cocoon -> Butterfly Transformation at 100% */}
            <GoalMetamorphosisBanner active={goalPct >= 100} />
          </section>

          {/* Quick Practice Section */}
          <section aria-label="Quick Practice">
            <div className="flex items-center justify-between mb-3 px-0.5">
              <h2 className="text-[16px] font-bold text-[#18182B] tracking-tight">
                Quick Practice
              </h2>
              <button
                type="button"
                onClick={() => setActiveSheet("practice")}
                className="min-h-[44px] px-2 -mr-2 text-[13px] font-semibold text-[#7C5CFF] hover:text-[#6544EC] transition-colors cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
              >
                See All
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {prioritizedPractice.map((item) => {
                const Icon = item.Icon;
                const isPreferred = preferences.interests.includes(item.skill);
                const pct = stats.skillProgress?.[item.skill] ?? 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenPractice(item.skill)}
                    className={`aurora-glass-card rounded-[24px] p-3.5 sm:p-4 text-left hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] ${
                      isPreferred ? "ring-1 ring-[#D9CEFF]" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`w-10 h-10 rounded-full ${item.iconBg} ${item.iconColor} flex items-center justify-center transition-transform duration-200 group-hover:scale-105`}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#9B9AB3] group-hover:text-[#7C5CFF] transition-colors" />
                    </div>

                    <div className="flex items-end justify-between gap-1.5 sm:gap-2 mt-4">
                      <div className="min-w-0">
                        <h3 className="text-[14px] sm:text-[15.5px] font-bold text-[#18182B] leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-[12px] font-medium text-[#7C7B96] mt-0.5 tabular-nums whitespace-nowrap">
                          {item.duration}
                        </p>
                      </div>

                      <ProgressRing
                        percentage={pct}
                        color={item.color}
                        gradientStart={item.gradientStart}
                        trackColor={item.trackColor}
                        size={40}
                        strokeWidth={4}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Continue Learning Section */}
          <section aria-label="Continue Learning">
            <div className="flex items-center justify-between mb-3 px-0.5">
              <h2 className="text-[16px] font-bold text-[#18182B] tracking-tight">
                Continue Learning
              </h2>
              <button
                type="button"
                onClick={() => setActiveSheet("courses")}
                className="min-h-[44px] px-2 -mr-2 text-[13px] font-semibold text-[#7C5CFF] hover:text-[#6544EC] transition-colors cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
              >
                See All
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCourse(featuredCourse)}
              className="w-full aurora-glass-card rounded-[26px] p-3.5 sm:p-4 flex items-center gap-3.5 text-left hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
            >
              {/* Paris Thumbnail */}
              <div className="relative w-16 h-16 rounded-[18px] overflow-hidden shrink-0 bg-gradient-to-br from-[#3B82F6] via-white to-[#EF4444] shadow-sm">
                {!thumbFailed ? (
                  <img
                    src={FRENCH_THUMBNAIL_URL}
                    alt="Paris café for language course"
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex">
                    <div className="flex-1 bg-[#2563EB]" />
                    <div className="flex-1 bg-white" />
                    <div className="flex-1 bg-[#EF4444]" />
                  </div>
                )}
                <div className="absolute bottom-1.5 left-1.5 w-5 h-3 rounded-[3px] overflow-hidden flex shadow-sm ring-1 ring-white/80">
                  <span className="flex-1 bg-[#1D4ED8]" />
                  <span className="flex-1 bg-white" />
                  <span className="flex-1 bg-[#DC2626]" />
                </div>
              </div>

              {/* Course Details */}
              <div className="flex-1 min-w-0">
                <h3 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#18182B] leading-snug">
                  {featuredCourse.title}
                </h3>
                <p className="text-[12.5px] font-medium text-[#7C7B96] mt-0.5 leading-snug">
                  {featuredCourse.lesson}
                </p>

                <div className="flex items-center gap-2.5 mt-2.5">
                  <div className="flex-1 h-2 rounded-full bg-[#EEEBFF] overflow-hidden shadow-[inset_0_1px_2px_rgba(124,92,255,0.08)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B5A0FF] via-[#8E73FF] to-[#7C5CFF]"
                      style={{
                        width: `${animatedCoursePct}%`,
                        transition:
                          "width 900ms cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                    />
                  </div>
                  <span className="text-[12px] font-bold text-[#7C5CFF] tabular-nums shrink-0">
                    {`${featuredCoursePct}%`}
                  </span>
                </div>
              </div>

              <div className="w-9 h-9 rounded-full bg-[#F5F3FF] text-[#7C5CFF] flex items-center justify-center shrink-0 group-hover:bg-[#7C5CFF] group-hover:text-white transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </section>
        </div>
      </div>

      {/* Bottom Navigation Bar (5-column layout, centered AI Assistant FAB) */}
      <BottomNavBar
        activeTab={activeSheet === "courses" ? "courses" : "home"}
        onHome={() => setActiveSheet(null)}
        onTutor={onOpenTutor}
        onCourses={() =>
          setActiveSheet(activeSheet === "courses" ? null : "courses")
        }
        onProfile={onOpenProfile}
      />

      {/* Course Lesson Quick Action Sheet */}
      <AnimatePresence>
        {selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-[#18182B]/22 backdrop-blur-[2px] flex items-end justify-center p-4"
            onClick={() => setSelectedCourse(null)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[480px] bg-white rounded-[26px] p-5 shadow-[0_20px_50px_rgba(32,26,72,0.22)]"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-[16px] font-bold text-[#18182B]">
                    {selectedCourse.title}
                  </h3>
                  <p className="text-[12.5px] text-[#7C7B96]">
                    {`${selectedCourse.lesson} · ${stats.courseProgress?.[selectedCourse.id] ?? 0}% complete`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full bg-[#F5F4FA] text-[#6B6A84] flex items-center justify-center hover:bg-[#ECE9F9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    const label = `${selectedCourse.title} — ${selectedCourse.lesson}`;
                    const courseId = selectedCourse.id;
                    setSelectedCourse(null);
                    onCompleteSession(label, undefined, courseId);
                  }}
                  className="min-h-[48px] rounded-2xl aurora-btn-primary text-white font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Lesson (+5m)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const prompt = selectedCourse.prompt;
                    setSelectedCourse(null);
                    onStartTopic(prompt);
                  }}
                  className="min-h-[48px] rounded-2xl bg-[#F4F0FF] text-[#5B3FD9] font-bold text-[14px] hover:bg-[#EAE3FF] cursor-pointer"
                >
                  Practice in AI Chat
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive See All / Notifications Drawer Sheets */}
      <AnimatePresence>
        {activeSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-40 bg-[#18182B]/22 backdrop-blur-[2px] flex items-end justify-center p-4"
            onClick={() => setActiveSheet(null)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[520px] max-h-[88%] flex flex-col bg-white rounded-[26px] overflow-hidden shadow-[0_20px_50px_rgba(32,26,72,0.22)]"
            >
              <div className="flex-none bg-white px-5 pt-4 pb-3 border-b border-[#F2EFFA] flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#18182B]">
                  {activeSheet === "notifications" && "Learning Reminders"}
                  {activeSheet === "practice" && "All Practice Modes"}
                  {activeSheet === "courses" && "All Courses"}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSheet(null)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full bg-[#F5F4FA] text-[#6B6A84] flex items-center justify-center hover:bg-[#ECE9F9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-5 pt-3 pb-4">
                {activeSheet === "notifications" && (
                  <div className="space-y-2.5 text-[14px] text-[#5C5B75]">
                    <div className="p-4 rounded-2xl bg-[#F6F4FF]">
                      <p className="font-semibold text-[#18182B]">
                        {`${Math.max(
                          0,
                          preferences.dailyGoalMinutes - cappedMinutes
                        )} minutes left for today's goal`}
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#6E6D89]">
                        {`Jump into Butterfly AI Tutor to finish your ${preferences.dailyGoalMinutes} min daily streak.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        onOpenTutor();
                      }}
                      className="w-full min-h-[46px] rounded-2xl aurora-btn-primary text-white font-semibold text-[14px] cursor-pointer transition-all"
                    >
                      Open AI Tutor
                    </button>
                  </div>
                )}

                {activeSheet === "practice" && (
                  <div className="space-y-2">
                    {ALL_PRACTICE_ITEMS.map((item) => {
                      const Icon = item.Icon;
                      const pct = stats.skillProgress?.[item.skill] ?? 0;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveSheet(null);
                            onOpenPractice(item.skill);
                          }}
                          className="w-full p-2.5 rounded-2xl bg-[#F8F7FE] hover:bg-[#EFEAFF] flex items-center justify-between gap-2.5 text-left cursor-pointer transition-colors"
                        >
                          <div className="flex-1 min-w-0 flex items-center gap-3 py-0.5">
                            <div
                              className={`w-10 h-10 rounded-full ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0`}
                            >
                              <Icon className="w-[18px] h-[18px]" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[14px] font-bold text-[#18182B]">
                                {item.title}
                              </p>
                              <p className="text-[12px] text-[#6E6D89] tabular-nums">
                                {item.duration}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <ProgressRing
                              percentage={pct}
                              color={item.color}
                              gradientStart={item.gradientStart}
                              trackColor={item.trackColor}
                              size={38}
                              strokeWidth={3.8}
                            />
                            <div className="w-8 h-8 rounded-full bg-white text-[#7C5CFF] flex items-center justify-center shadow-xs">
                              <ArrowUpRight className="w-4 h-4" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeSheet === "courses" && (
                  <div className="space-y-2 text-[14px]">
                    {ALL_COURSES.map((course) => {
                      const coursePct = stats.courseProgress?.[course.id] ?? 0;
                      return (
                        <div
                          key={course.id}
                          className="p-3 rounded-2xl bg-[#F7F6FE] flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSheet(null);
                              onStartTopic(course.prompt);
                            }}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <p className="font-bold text-[#18182B]">
                              {course.title}
                            </p>
                            <p className="text-[12.5px] text-[#6E6D89] mt-0.5">
                              {course.lesson}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex-1 h-1.5 rounded-full bg-[#E8E4FA] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${coursePct}%`,
                                    background: `linear-gradient(90deg, ${course.accent}99 0%, ${course.accent} 100%)`,
                                  }}
                                />
                              </div>
                              <span
                                className="text-[12px] font-bold tabular-nums"
                                style={{ color: course.accent }}
                              >
                                {`${coursePct}%`}
                              </span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveSheet(null);
                              onCompleteSession(
                                `${course.title} — ${course.lesson}`,
                                undefined,
                                course.id
                              );
                            }}
                            className="min-h-[40px] px-3 rounded-xl aurora-btn-primary text-white text-[12.5px] font-bold cursor-pointer shrink-0 transition-all"
                          >
                            Complete
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
