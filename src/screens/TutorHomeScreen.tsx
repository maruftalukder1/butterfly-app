import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  Mic,
  MoreHorizontal,
} from "lucide-react";
import { AuroraOrb } from "../components/AuroraOrb";
import { ButterflyLogo } from "../components/ButterflyLogo";
import { ChatInputBar } from "../components/ChatInputBar";

interface TutorHomeScreenProps {
  userName: string;
  credits: number;
  onBack: () => void;
  onOpenChat: () => void;
  onStartTopic: (prompt: string) => void;
  onSendMessage: (message: string) => void;
  onResetChat: () => void;
  onUpgradeClick: () => void;
}

export function TutorHomeScreen({
  userName,
  credits,
  onBack,
  onOpenChat,
  onStartTopic,
  onSendMessage,
  onResetChat,
  onUpgradeClick,
}: TutorHomeScreenProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const firstName = userName.trim().split(/\s+/)[0] || "Kane";

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Scrollable Middle Area with Sticky Header */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto phone-scroll"
      >
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 aurora-sticky-header px-5 pt-4 pb-3 grid grid-cols-[44px_1fr_44px] items-center gap-2 caret-transparent">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Home"
            className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-center gap-1.5 select-none">
            <ButterflyLogo size="xs" />
            <h1 className="text-[16px] font-bold text-[#18182B] text-center">
              Butterfly AI Tutor
            </h1>
          </div>

          <div className="relative flex justify-end">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Tutor options"
              className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 w-48 rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-10px_rgba(58,45,120,0.22)] ring-1 ring-[#ECE9FA] z-40">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenChat();
                  }}
                  className="w-full text-left px-3 py-2.5 text-[13.5px] font-medium text-[#18182B] rounded-xl hover:bg-[#F5F3FF] transition-colors cursor-pointer"
                >
                  Open Smart Chart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetChat();
                    onOpenChat();
                  }}
                  className="w-full text-left px-3 py-2.5 text-[13.5px] font-medium text-[#18182B] rounded-xl hover:bg-[#F5F3FF] transition-colors cursor-pointer"
                >
                  Reset Example Chat
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Orb, Greeting & Topic Cards */}
        <div className="min-h-[calc(100%-70px)] flex flex-col items-center justify-center px-4 sm:px-5 pt-1 pb-6">
          <div className="mb-2.5 sm:mb-4">
            <AuroraOrb size="lg" />
          </div>

          <p className="text-[14px] sm:text-[14.5px] font-medium text-[#7C7B96]">
            {`Hello, ${firstName}`}
          </p>
          <h2 className="text-[20px] sm:text-[25px] font-extrabold text-[#18182B] tracking-tight mt-0.5 mb-3.5 sm:mb-5 text-center">
            How can I help you?
          </h2>

          {/* Side-by-side Topic Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
            <button
              type="button"
              onClick={() =>
                onStartTopic(
                  "I'd like to practice speaking clearly and sound more natural today."
                )
              }
              className="aurora-glass-card rounded-[24px] p-3.5 sm:p-4 text-left hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer group flex flex-col justify-between min-h-[122px] sm:min-h-[144px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F2EEFF] text-[#7C5CFF] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Mic className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#9B9AB3] group-hover:text-[#7C5CFF] transition-colors" />
              </div>

              <div className="mt-2.5 sm:mt-3">
                <h3 className="text-[12.5px] min-[390px]:text-[13.5px] sm:text-[15px] font-bold text-[#18182B] leading-snug whitespace-nowrap">
                  Practice Speaking
                </h3>
                <p className="text-[12px] leading-[1.4] text-[#6E6D89] mt-1">
                  Practice speaking clearly and sound more natural
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                onStartTopic(
                  "Let's learn new vocabulary words I can use in everyday conversation."
                )
              }
              className="aurora-glass-card rounded-[24px] p-3.5 sm:p-4 text-left hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer group flex flex-col justify-between min-h-[122px] sm:min-h-[144px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFF3EA] text-[#FF8C42] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <BookOpen className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#9B9AB3] group-hover:text-[#FF8C42] transition-colors" />
              </div>

              <div className="mt-2.5 sm:mt-3">
                <h3 className="text-[12.5px] min-[390px]:text-[13.5px] sm:text-[15px] font-bold text-[#18182B] leading-snug whitespace-nowrap">
                  Learn Vocabulary
                </h3>
                <p className="text-[12px] leading-[1.4] text-[#6E6D89] mt-1">
                  Expand your vocabulary with new words every day
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Input Bar */}
      <footer className="shrink-0 z-20 px-4 sm:px-5 pt-2 pb-4 aurora-sticky-header border-t border-white/70">
        <ChatInputBar
          credits={credits}
          onSend={onSendMessage}
          onUpgradeClick={onUpgradeClick}
        />
      </footer>
    </div>
  );
}
