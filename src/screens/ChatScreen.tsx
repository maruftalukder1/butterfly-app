import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Maximize2,
  MoreHorizontal,
  RotateCcw,
  ThumbsUp,
  X,
} from "lucide-react";
import { AuroraOrb } from "../components/AuroraOrb";
import { Avatar } from "../components/Avatar";
import {
  ButterflyLogo,
  FlappingButterflyLoader,
  SleepingButterfly,
} from "../components/ButterflyLogo";
import { ChatInputBar } from "../components/ChatInputBar";
import { isDemoMode } from "../services/modelApi";
import { ChatMessage, TargetLanguage } from "../types/app";

interface ChatScreenProps {
  messages: ChatMessage[];
  isSending: boolean;
  retryingId: string | null;
  credits: number;
  targetLanguage: TargetLanguage;
  userName: string;
  userAvatarUrl?: string;
  onBack: () => void;
  onSendMessage: (message: string) => void;
  onToggleLike: (id: string) => void;
  onRetryMessage: (aiMessageId: string) => void;
  onResetChat: () => void;
  onClearChat: () => void;
  onUpgradeClick: () => void;
  onCompleteSession: (label: string) => void;
}

export function ChatScreen({
  messages,
  isSending,
  retryingId,
  credits,
  targetLanguage,
  userName,
  userAvatarUrl,
  onBack,
  onSendMessage,
  onToggleLike,
  onRetryMessage,
  onResetChat,
  onClearChat,
  onUpgradeClick,
  onCompleteSession,
}: ChatScreenProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedText, setExpandedText] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [likeFlutterId, setLikeFlutterId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef(messages.length);
  const hasMountedRef = useRef(false);

  const demoActive = isDemoMode();
  const isBusy = isSending || retryingId !== null;

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (isSending) {
        scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
      } else {
        scrollRef.current?.scrollTo(0, 0);
      }
      prevCountRef.current = messages.length;
      return;
    }

    if (messages.length > prevCountRef.current || isSending) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevCountRef.current = messages.length;
  }, [messages.length, isSending]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in restricted frames
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const handleLikeClick = (msg: ChatMessage) => {
    if (!msg.liked) {
      setLikeFlutterId(msg.id);
      setTimeout(() => {
        setLikeFlutterId((prev) => (prev === msg.id ? null : prev));
      }, 600);
    }
    onToggleLike(msg.id);
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Scrollable Area with Sticky Header */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto phone-scroll"
      >
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 aurora-sticky-header px-5 pt-4 pb-2.5 caret-transparent">
          <div className="grid grid-cols-[44px_1fr_44px] items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to AI Tutor"
              className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center gap-1.5 select-none">
              <ButterflyLogo size="xs" />
              <h1 className="text-[16px] font-bold text-[#18182B] text-center">
                Smart Chart
              </h1>
            </div>

            <div className="relative flex justify-end">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Conversation menu"
                className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 w-56 rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-10px_rgba(58,45,120,0.22)] ring-1 ring-[#ECE9FA] z-40">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onCompleteSession("Smart Chart Conversation");
                    }}
                    className="w-full text-left px-3 py-2.5 text-[13.5px] font-semibold text-[#7C5CFF] rounded-xl hover:bg-[#F5F3FF] transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete Session (+5m)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onResetChat();
                    }}
                    className="w-full text-left px-3 py-2.5 text-[13.5px] font-medium text-[#18182B] rounded-xl hover:bg-[#F5F3FF] transition-colors cursor-pointer"
                  >
                    Restore Example Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onClearChat();
                    }}
                    className="w-full text-left px-3 py-2.5 text-[13.5px] font-medium text-[#E11D48] rounded-xl hover:bg-[#FFF1F2] transition-colors cursor-pointer"
                  >
                    Clear Conversation
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Demo mode badge + finish session chip */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {demoActive && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5B3FD9] text-[12px] font-semibold tracking-tight">
                Demo mode — connect your model in modelApi.ts
              </span>
            )}
            <button
              type="button"
              onClick={() => onCompleteSession("Smart Chart Conversation")}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 text-[#7C5CFF] text-[12px] font-bold shadow-xs ring-1 ring-[#E4DFFA] hover:bg-[#F4F0FF] cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Finish (+5m)</span>
            </button>
          </div>
        </header>

        {/* Messages List */}
        <div className="px-4 sm:px-5 pt-2 pb-12 space-y-4">
          {/* Empty State with Sleeping Butterfly */}
          {messages.length === 0 && !isSending && (
            <div className="min-h-[280px] flex flex-col items-center justify-center text-center px-6 py-10">
              <SleepingButterfly className="mb-3" />
              <p className="text-[15.5px] font-bold text-[#18182B]">
                Butterfly is resting quietly
              </p>
              <p className="text-[13.5px] text-[#6E6D89] mt-1 max-w-[260px]">
                Send a message below to wake your tutor and start practicing.
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isAi = msg.sender === "ai";
            const isRetryingThis = retryingId === msg.id;

            if (isAi) {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex items-start gap-2.5"
                >
                  <AuroraOrb size="sm" className="mt-0.5" />

                  <div className="flex-1 min-w-0 max-w-[84%]">
                    <div
                      className={`rounded-[22px] rounded-tl-[6px] px-4 py-3 text-[14px] leading-[1.54] shadow-[0_8px_22px_-10px_rgba(92,76,170,0.16)] ${
                        msg.isError
                          ? "bg-[#FFF5F5] text-[#B91C1C] ring-1 ring-[#FECACA]"
                          : "bg-white/95 text-[#1E1D38]"
                      }`}
                    >
                      {isRetryingThis ? (
                        <div className="flex items-center gap-2.5 py-0.5 text-[#7C5CFF] font-medium text-[13.5px]">
                          <FlappingButterflyLoader />
                          <span>Butterfly is regenerating...</span>
                        </div>
                      ) : (
                        msg.text
                      )}
                    </div>

                    {/* Consistent AI Action Row on EVERY AI message */}
                    <div className="flex items-center justify-between px-1 mt-1.5 text-[#8E8DA7]">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          disabled={isRetryingThis}
                          aria-label="Copy reply"
                          title="Copy"
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/80 hover:text-[#7C5CFF] disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-[#2EC486]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <div className="relative">
                          {/* Single fluttering butterfly on Like tap (~0.55s) */}
                          <AnimatePresence>
                            {likeFlutterId === msg.id && (
                              <motion.svg
                                viewBox="0 0 24 20"
                                className="pointer-events-none absolute -top-2 left-1 w-5 h-4 z-20"
                                initial={{ opacity: 0, y: 2, scale: 0.6 }}
                                animate={{
                                  opacity: [0, 1, 1, 0],
                                  y: [2, -26],
                                  x: [0, 6, -4],
                                  scale: [0.7, 1.1, 0.9],
                                }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.55, ease: "easeOut" }}
                              >
                                <path
                                  d="M11 9C9 3 2 2 2 7C2 11 6 13 10 11Z"
                                  fill="#7C5CFF"
                                />
                                <path
                                  d="M13 9C15 3 22 2 22 7C22 11 18 13 14 11Z"
                                  fill="#7C5CFF"
                                />
                                <path
                                  d="M10 12C6 13 4 17 6 19C8 20 10 17 11 14Z"
                                  fill="#B5A3FF"
                                />
                                <path
                                  d="M14 12C18 13 20 17 18 19C16 20 14 17 13 14Z"
                                  fill="#B5A3FF"
                                />
                              </motion.svg>
                            )}
                          </AnimatePresence>

                          <button
                            type="button"
                            onClick={() => handleLikeClick(msg)}
                            disabled={isRetryingThis}
                            aria-label="Like reply"
                            title="Like"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 ${
                              msg.liked
                                ? "text-[#7C5CFF] bg-[#EFEAFF]"
                                : "hover:bg-white/80 hover:text-[#7C5CFF]"
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedText(msg.text)}
                          disabled={isRetryingThis}
                          aria-label="Expand reply"
                          title="Expand"
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/80 hover:text-[#7C5CFF] disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRetryMessage(msg.id)}
                        disabled={isBusy}
                        aria-label="Retry reply"
                        title="Regenerate reply"
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 ${
                          isRetryingThis
                            ? "text-[#7C5CFF] bg-[#EFEAFF]"
                            : "hover:bg-white/80 hover:text-[#7C5CFF]"
                        }`}
                      >
                        <RotateCcw
                          className={`w-3.5 h-3.5 ${
                            isRetryingThis ? "animate-spin" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="flex items-end justify-end gap-2.5"
              >
                <div className="max-w-[78%] rounded-[22px] rounded-tr-[6px] bg-gradient-to-br from-[#957BFF] via-[#7C5CFF] to-[#6847EE] text-white px-4 py-3 text-[14px] leading-[1.54] shadow-[0_10px_24px_-8px_rgba(124,92,255,0.45)]">
                  {msg.text}
                </div>
                <Avatar
                  src={userAvatarUrl}
                  name={userName}
                  sizeClass="w-8 h-8"
                  className="mb-0.5"
                />
              </motion.div>
            );
          })}

          {/* Flapping Butterfly Loading Indicator */}
          {isSending && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5"
            >
              <AuroraOrb size="sm" className="mt-0.5" />
              <div className="rounded-[22px] rounded-tl-[6px] bg-white/95 px-4 py-3 shadow-[0_8px_22px_-10px_rgba(92,76,170,0.16)] flex items-center gap-2.5">
                <FlappingButterflyLoader />
                <span className="text-[13px] font-medium text-[#7C5CFF]">
                  Butterfly is thinking...
                </span>
              </div>
            </motion.div>
          )}

          <div ref={scrollEndRef} className="h-4" />
        </div>
      </div>

      {/* Fixed Bottom Credits + Input Bar */}
      <footer className="shrink-0 z-20 px-4 sm:px-5 pt-2 pb-4 aurora-sticky-header border-t border-white/70">
        <ChatInputBar
          credits={credits}
          targetLanguage={targetLanguage}
          onSend={onSendMessage}
          onUpgradeClick={onUpgradeClick}
          disabled={isBusy}
        />
      </footer>

      {/* Scrollable Expanded Message Reader Modal */}
      <AnimatePresence>
        {expandedText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-[#18182B]/25 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 sm:p-5"
            onClick={() => setExpandedText(null)}
          >
            <motion.div
              initial={{ y: 20, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[520px] max-h-[80%] flex flex-col bg-white rounded-[26px] overflow-hidden shadow-[0_24px_60px_rgba(32,26,72,0.24)]"
            >
              <div className="flex-none bg-white px-5 pt-5 pb-3.5 border-b border-[#F2EFFA] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AuroraOrb size="sm" />
                  <span className="text-[14.5px] font-bold text-[#18182B]">
                    Butterfly AI Tutor
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedText(null)}
                  aria-label="Close expanded message"
                  className="w-10 h-10 rounded-full bg-[#F5F4FA] text-[#6B6A84] flex items-center justify-center hover:bg-[#ECE9F9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-5 pt-3.5 pb-5">
                <p className="text-[15px] leading-[1.68] text-[#1E1D38] whitespace-pre-wrap">
                  {expandedText}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
