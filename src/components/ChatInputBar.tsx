import { FormEvent, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Plus, Send, Wand2 } from "lucide-react";
import { TargetLanguage } from "../types/app";

interface ChatInputBarProps {
  credits: number;
  targetLanguage?: TargetLanguage;
  onSend: (message: string) => void;
  onUpgradeClick: () => void;
  disabled?: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

const LANG_CODES: Record<TargetLanguage, string> = {
  English: "en-US",
  French: "fr-FR",
  Spanish: "es-ES",
  German: "de-DE",
  Italian: "it-IT",
  Japanese: "ja-JP",
};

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
  targetLanguage = "French",
  onSend,
  onUpgradeClick,
  disabled = false,
}: ChatInputBarProps) {
  const [value, setValue] = useState("");
  const [suggestionIdx, setSuggestionIdx] = useState(0);
  const [topicIdx, setTopicIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    setVoiceNote(null);
    onSend(trimmed);
    setValue("");
  };

  const handleWand = () => {
    setVoiceNote(null);
    const nextPrompt = SMART_SUGGESTIONS[suggestionIdx % SMART_SUGGESTIONS.length];
    setValue(nextPrompt);
    setSuggestionIdx((prev) => prev + 1);
  };

  const handlePlus = () => {
    setVoiceNote(null);
    const nextTopic = QUICK_TOPICS[topicIdx % QUICK_TOPICS.length];
    setValue(nextTopic);
    setTopicIdx((prev) => prev + 1);
  };

  const handleMic = () => {
    if (disabled) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setVoiceNote(
        "Voice input isn't supported in this browser. Try Chrome, Edge, or Safari, or type your message below."
      );
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = LANG_CODES[targetLanguage] || "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onresult = (event) => {
        const chunks: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i]?.[0]?.transcript?.trim();
          if (piece) chunks.push(piece);
        }
        const spoken = chunks.join(" ").trim();
        setListening(false);
        if (spoken) {
          setVoiceNote(null);
          setValue((prev) => {
            const existing = prev.trim();
            return existing ? `${existing} ${spoken}` : spoken;
          });
        } else {
          setVoiceNote("Didn't catch that clearly — tap the mic to try again.");
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceNote(
            "Microphone permission was denied. Please allow mic access or type below."
          );
        } else {
          setVoiceNote(
            "Voice recognition couldn't capture audio — try again or type below."
          );
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      setVoiceNote(null);
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNote(
        "Voice input isn't available right now — type your message below."
      );
    }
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

      {/* Listening / Unsupported Voice Feedback */}
      {listening && (
        <div
          role="status"
          aria-live="polite"
          className="mb-2 px-3 py-1.5 rounded-2xl bg-[#FFF1F2] text-[#BE123C] text-[12.5px] font-semibold flex items-center justify-between gap-2 ring-1 ring-[#FECDD3]"
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E11D48] animate-ping" />
            <span>Listening... speak now, then review or send</span>
          </span>
          <button
            type="button"
            onClick={handleMic}
            className="text-[12px] font-bold underline cursor-pointer"
          >
            Stop
          </button>
        </div>
      )}

      {!listening && voiceNote && (
        <div
          role="status"
          aria-live="polite"
          className="mb-2 px-3 py-1.5 rounded-2xl bg-[#F4F0FF] text-[#5B3FD9] text-[12px] font-medium flex items-center justify-between gap-2 ring-1 ring-[#E4DFFA]"
        >
          <span>{voiceNote}</span>
          <button
            type="button"
            onClick={() => setVoiceNote(null)}
            aria-label="Dismiss voice notice"
            className="text-[12px] font-bold px-1.5 cursor-pointer shrink-0"
          >
            OK
          </button>
        </div>
      )}

      {/* Rounded Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1 bg-white/95 rounded-[26px] pl-3.5 pr-1.5 py-1.5 shadow-[0_10px_28px_-8px_rgba(102,88,176,0.18),0_0_0_1px_rgba(255,255,255,0.9)]"
      >
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (voiceNote) setVoiceNote(null);
          }}
          disabled={disabled}
          placeholder={
            listening
              ? "Listening..."
              : "Ask anything about your learning..."
          }
          aria-label="Ask anything about your learning"
          className="flex-1 min-w-0 pr-1 bg-transparent text-[13px] sm:text-[14px] text-[#18182B] placeholder:text-[#9897B2] focus:outline-none py-1.5"
        />

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleWand}
            title="Insert smart practice prompt"
            aria-label="Insert smart practice prompt"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#7E7D98] hover:text-[#7C5CFF] hover:bg-[#F3F0FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <Wand2 className="w-[15px] h-[15px] sm:w-[16px] sm:h-[16px]" />
          </button>

          <button
            type="button"
            onClick={handlePlus}
            title="Add topic prompt"
            aria-label="Add topic prompt"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#7E7D98] hover:text-[#7C5CFF] hover:bg-[#F3F0FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <Plus className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]" />
          </button>

          <button
            type="button"
            onClick={handleMic}
            disabled={disabled}
            title={listening ? "Stop voice input" : "Speak with microphone"}
            aria-label={listening ? "Stop voice input" : "Speak with microphone"}
            aria-pressed={listening}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] ${
              listening
                ? "bg-[#E11D48] text-white shadow-[0_6px_16px_rgba(225,29,72,0.38)] animate-pulse"
                : "text-[#7E7D98] hover:text-[#7C5CFF] hover:bg-[#F3F0FF]"
            }`}
          >
            {listening ? (
              <MicOff className="w-[15px] h-[15px] sm:w-[16px] sm:h-[16px]" />
            ) : (
              <Mic className="w-[15px] h-[15px] sm:w-[16px] sm:h-[16px]" />
            )}
          </button>

          <button
            type="submit"
            disabled={disabled || !value.trim()}
            aria-label="Send message"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full aurora-btn-primary flex items-center justify-center active:scale-95 disabled:opacity-55 disabled:active:scale-100 transition-all cursor-pointer ml-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7C5CFF]"
          >
            <Send className="w-[15px] h-[15px] sm:w-[16px] sm:h-[16px] -translate-x-[0.5px] translate-y-[0.5px]" />
          </button>
        </div>
      </form>
    </div>
  );
}
