export type ScreenId =
  | "onboarding"
  | "home"
  | "tutor"
  | "chat"
  | "profile"
  | "premium"
  | "editPreferences";

export type SkillInterest =
  | "Speaking"
  | "Listening"
  | "Reading"
  | "Writing"
  | "Vocabulary"
  | "Grammar";

export type TargetLanguage =
  | "English"
  | "French"
  | "Spanish"
  | "German"
  | "Italian"
  | "Japanese";

export type ProficiencyLevel = "Beginner" | "Intermediate" | "Advanced";

export type DailyGoalMinutes = 5 | 10 | 15 | 20;

export interface UserPreferences {
  name: string;
  email: string;
  isGuest: boolean;
  interests: SkillInterest[];
  targetLanguage: TargetLanguage;
  dailyGoalMinutes: DailyGoalMinutes;
  level: ProficiencyLevel;
  remindersEnabled: boolean;
  soundEffectsEnabled: boolean;
}

export interface ProgressStats {
  dailyMinutesDone: number;
  streakDays: number;
  wordsLearned: number;
  xp: number;
  completedSessions: number;
}

export interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  text: string;
  liked?: boolean;
  isError?: boolean;
  promptForRetry?: string;
}

export const USER_PROFILE = {
  name: "Kane Williamson",
  firstName: "Kane",
  greeting: "Good Morning",
  avatarUrl: "https://i.pravatar.cc/80?img=12",
  avatarFallbackUrl: "/src/assets/images/kane_avatar_1796306216552.jpg",
};

export const FRENCH_THUMBNAIL_URL =
  "/src/assets/images/paris_cafe_thumbnail_1796306215728.jpg";

export const DEFAULT_PREFERENCES: UserPreferences = {
  name: "Kane Williamson",
  email: "",
  isGuest: true,
  interests: ["Speaking", "Vocabulary"],
  targetLanguage: "French",
  dailyGoalMinutes: 20,
  level: "Beginner",
  remindersEnabled: true,
  soundEffectsEnabled: false,
};

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m-1",
    sender: "ai",
    text: "Hello Kane! Let's practice daily conversation today. How was your morning?",
  },
  {
    id: "m-2",
    sender: "user",
    text: "It was good! I went for a walk and had coffee.",
  },
  {
    id: "m-3",
    sender: "ai",
    text: "Great! A small correction: say 'I went for a walk and had coffee' — well done, that sentence is already correct. Try: 'After my walk, I felt fresh and ready to learn.'",
  },
  {
    id: "m-4",
    sender: "user",
    text: "After my walk, I felt fresh and ready to learn.",
  },
  {
    id: "m-5",
    sender: "ai",
    text: "Perfect! Your sentence is clear and natural. Keep it up — small progress every day leads to big results.",
  },
];
