import { BookOpen, Home, MessageCircle, Sparkles, User } from "lucide-react";

interface BottomNavBarProps {
  activeTab: "home" | "courses" | "profile";
  onHome: () => void;
  onTutor: () => void;
  onCourses: () => void;
  onProfile: () => void;
}

export function BottomNavBar({
  activeTab,
  onHome,
  onTutor,
  onCourses,
  onProfile,
}: BottomNavBarProps) {
  return (
    <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[410px] z-30 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto aurora-pill-nav rounded-full h-[64px] px-2 grid grid-cols-5 items-center gap-1 relative"
      >
        {/* Col 1: Home */}
        <button
          type="button"
          onClick={onHome}
          aria-label="Home"
          className={`mx-auto w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7C5CFF] ${
            activeTab === "home"
              ? "aurora-btn-primary text-white"
              : "text-[#8E8DA7] hover:text-[#7C5CFF] hover:bg-[#F5F3FF]"
          }`}
        >
          <Home
            className={`w-[19px] h-[19px] ${
              activeTab === "home" ? "fill-current" : ""
            }`}
          />
        </button>

        {/* Col 2: Tutor Chat */}
        <button
          type="button"
          onClick={onTutor}
          aria-label="Open AI Tutor Chat"
          className="mx-auto w-11 h-11 rounded-full text-[#8E8DA7] hover:text-[#7C5CFF] hover:bg-[#F5F3FF] flex items-center justify-center cursor-pointer transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
        >
          <MessageCircle className="w-[20px] h-[20px]" />
        </button>

        {/* Col 3: Center Raised AI Assistant FAB */}
        <div className="flex items-center justify-center relative z-10">
          <button
            type="button"
            onClick={onTutor}
            aria-label="Start Butterfly AI Tutor"
            className="-translate-y-2.5 w-[54px] h-[54px] rounded-full aurora-btn-primary text-white flex items-center justify-center ring-4 ring-[#F4F2FC] hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7C5CFF]"
          >
            <Sparkles className="w-[22px] h-[22px]" />
          </button>
        </div>

        {/* Col 4: Courses */}
        <button
          type="button"
          onClick={onCourses}
          aria-label="Courses"
          className={`mx-auto w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] ${
            activeTab === "courses"
              ? "bg-[#F2EEFF] text-[#7C5CFF]"
              : "text-[#8E8DA7] hover:text-[#7C5CFF] hover:bg-[#F5F3FF]"
          }`}
        >
          <BookOpen className="w-[20px] h-[20px]" />
        </button>

        {/* Col 5: Profile */}
        <button
          type="button"
          onClick={onProfile}
          aria-label="Profile"
          className={`mx-auto w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7C5CFF] ${
            activeTab === "profile"
              ? "aurora-btn-primary text-white"
              : "text-[#8E8DA7] hover:text-[#7C5CFF] hover:bg-[#F5F3FF]"
          }`}
        >
          <User className="w-[20px] h-[20px]" />
        </button>
      </nav>
    </div>
  );
}
