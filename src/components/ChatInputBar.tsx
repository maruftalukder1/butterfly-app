import { FormEvent, useState } from "react";
import { Mic, Plus, Send, Wand2 } from "lucide-react";

interface ChatInputBarProps {
  credits: number;
  onSend: (message: string) => void;
  onUpgradeClick: () => void;
  disabled?: boolean;
}

const SMART_SUGGESTIONS = [
  "Can you help me sound more natural when ordering coffee in French?",
  "Give me 3 intermediate vocabulary words for daily conversation.",
  "Let's roleplay checking into a hotel in Paris.",
  "Correct this sentence: 'Yesterday I have been walking near the river.'",
];

const QUICK_TOPICS = [
  "Practice speaking about my weekend plans",
  "Teach me 5 polite French café phrases",
  "Quiz me on common travel idioms",
];

export function ChatInputBar({
  credits,
  onSend,
  onUpgradeClick,
  disabled = false,
}: ChatInputBarProps) {
  const [value, setValue] = useState("");
  const [suggestionIdx, setSuggestionIdx] = useState(0);
  const [topicIdx, setTopicIdx] = useState(0);
  const [listening, setListening] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleWand = () => {
    const nextPrompt = SMART_SUGGESTIONS[suggestionIdx % SMART_SUGGESTIONS.length];
    setValue(nextPrompt);
    setSuggestionIdx((prev) => prev + 1);
  };

  const handlePlus = () => {
    const nextTopic = QUICK_TOPICS[topicIdx % QUICK_TOPICS.length];
    setValue(nextTopic);
    setTopicIdx((prev) => prev + 1);
  };

  const handleMic = () => {
    if (listening) {
      setListening(false);
      return;
    }
    setListening(true);
    setTimeout(() => {
      setValue((prev) =>
        prev.trim()
          ? prev
          : "Bonjour! Je voudrais pratiquer ma prononciation aujourd'hui."
      );
      setListening(false);
    }, 650);
  };

  return (
    <div className="pt-1.5 pb-1">
      {/* Credits + Upgrade Row */}
      <div className="flex items-center justify-between px-2 mb-2">
        <span className="text-[12.5px] font-medium text-[#7C7B96] [word-spacing:0.18em] tracking-[0.01em]">
          {`${credits} Credit remaining`}
        </span>
        <button
          type="button"
          onClick={onUpgradeClick}
          className="text-[12.5px] font-bold text-[#1B1A33] hover:text-[#7C5CFF] transition-colors cursor-pointer min-h-[36px] px-2 -mr-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
        >
          Upgrade
        </button>
      </div>

      {/* Rounded Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 bg-white/95 rounded-[26px] pl-3.5 pr-1.5 py-1.5 shadow-[0_10px_28px_-8px_rgba(102,88,176,0.18),0_0_0_1px_rgba(255,255,255,0.9)]"
      >
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={disabled}
          placeholder={
            listening
              ? "Listening for your voice..."
              : "Ask anything about your learning..."
          }
          aria-label="Ask anything about your learning"
          className="flex-1 min-w-0 pr-2 bg-transparent text-[11px] min-[400px]:text-[12px] sm:text-[14px] text-[#18182B] placeholder:text-[#9897B2] placeholder:tracking-[-0.02em] sm:placeholder:tracking-normal focus:outline-none py-1.5"
        />

        <div className="flex items-center gap-0 sm:gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleWand}
            title="Insert smart practice prompt"
            aria-label="Insert smart practice prompt"
            className="w-[26px] h-[26px] sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#7E7D98] hover:text-[#7C5CFF] hover:bg-[#F3F0FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <Wand2 className="w-[14px] h-[14px] sm:w-[16px] sm:h-[16px]" />
          </button>

          <button
            type="button"
            onClick={handlePlus}
            title="Add topic prompt"
            aria-label="Add topic prompt"
            className="w-[26px] h-[26px] sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#7E7D98] hover:text-[#7C5CFF] hover:bg-[#F3F0FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <Plus className="w-[15px] h-[15px] sm:w-[17px] sm:h-[17px]" />
          </button>

          <button
            type="button"
            onClick={handleMic}
            title="Voice input"
            aria-label="Voice input"
            className={`w-[26px] h-[26px] sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] ${
              listening
                ? "bg-[#EFEAFF] text-[#7C5CFF] animate-pulse"
                : "text-[#7E7D98] hover:text-[#7C5CFF] hover:bg-[#F3F0FF]"
            }`}
          >
            <Mic className="w-[14px] h-[14px] sm:w-[16px] sm:h-[16px]" />
          </button>

          <button
            type="submit"
            disabled={disabled || !value.trim()}
            aria-label="Send message"
            className="w-[34px] h-[34px] sm:w-10 sm:h-10 rounded-full aurora-btn-primary flex items-center justify-center active:scale-95 disabled:opacity-55 disabled:active:scale-100 transition-all cursor-pointer ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7C5CFF]"
          >
            <Send className="w-[14px] h-[14px] sm:w-[16px] sm:h-[16px] -translate-x-[0.5px] translate-y-[0.5px]" />
          </button>
        </div>
      </form>
    </div>
  );
}
