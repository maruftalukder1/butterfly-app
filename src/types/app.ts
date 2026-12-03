export type ScreenId =
  | "onboarding"
  | "home"
  | "tutor"
  | "chat"
  | "profile"
  | "premium"
  | "editPreferences"
  | "practice";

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
  avatarUrl?: string;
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
  skillProgress: Record<SkillInterest, number>;
  courseProgress: Record<string, number>;
}

export const ZERO_STATS: ProgressStats = {
  dailyMinutesDone: 0,
  streakDays: 0,
  wordsLearned: 0,
  xp: 0,
  completedSessions: 0,
  skillProgress: {
    Speaking: 0,
    Listening: 0,
    Reading: 0,
    Writing: 0,
    Vocabulary: 0,
    Grammar: 0,
  },
  courseProgress: {
    "french-beginners": 0,
    "daily-fluency": 0,
    "business-english": 0,
    pronunciation: 0,
  },
};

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
  avatarUrl: "",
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
    text: "Welcome to Butterfly! I'm your AI language tutor. What would you like to practise today?",
  },
];
