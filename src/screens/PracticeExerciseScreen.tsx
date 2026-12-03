import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  FileText,
  Headphones,
  Layers,
  Mic,
  MicOff,
  PenLine,
  RotateCw,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import { ButterflyLogo } from "../components/ButterflyLogo";
import { SkillInterest, TargetLanguage } from "../types/app";

interface PracticeExerciseScreenProps {
  skill: SkillInterest;
  targetLanguage: TargetLanguage;
  onBack: () => void;
  onComplete: (skill: SkillInterest, label: string) => void;
}

interface SpeakingPrompt {
  phrase: string;
  meaning: string;
  tip: string;
}

interface VocabCard {
  term: string;
  partOfSpeech: string;
  translation: string;
  example: string;
}

interface ChoiceQuestion {
  prompt: string;
  audioSentence?: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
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

const SPEAKING_DATA: Record<TargetLanguage, SpeakingPrompt[]> = {
  French: [
    {
      phrase: "Bonjour, je voudrais un café crème",
      meaning: "Hello, I would like a coffee with cream",
      tip: "Speak smoothly and pause gently after 'Bonjour'.",
    },
    {
      phrase: "Merci beaucoup, bonne journée",
      meaning: "Thank you very much, have a nice day",
      tip: "Keep the ending light and warm.",
    },
    {
      phrase: "Où est la station de métro",
      meaning: "Where is the metro station?",
      tip: "Lift your tone slightly at the end for a question.",
    },
  ],
  Spanish: [
    {
      phrase: "Hola, quiero un café con leche por favor",
      meaning: "Hello, I would like a coffee with milk please",
      tip: "Pronounce each vowel clearly and evenly.",
    },
    {
      phrase: "Muchas gracias, que tengas un buen día",
      meaning: "Thank you very much, have a good day",
      tip: "Keep the rhythm relaxed and friendly.",
    },
    {
      phrase: "Dónde está la estación más cercana",
      meaning: "Where is the nearest station?",
      tip: "Stress 'Dón-de' at the start of the question.",
    },
  ],
  German: [
    {
      phrase: "Guten Morgen, ich hätte gern einen Kaffee",
      meaning: "Good morning, I would like a coffee",
      tip: "Say 'ich hätte gern' smoothly as one phrase.",
    },
    {
      phrase: "Vielen Dank und einen schönen Tag",
      meaning: "Many thanks and have a lovely day",
      tip: "Keep the consonants crisp and clear.",
    },
    {
      phrase: "Entschuldigung, wo ist der Bahnhof",
      meaning: "Excuse me, where is the train station?",
      tip: "Pause briefly after 'Entschuldigung'.",
    },
  ],
  Italian: [
    {
      phrase: "Buongiorno, vorrei un cappuccino per favore",
      meaning: "Good morning, I would like a cappuccino please",
      tip: "Let the vowels ring naturally at a calm pace.",
    },
    {
      phrase: "Grazie mille, buona giornata",
      meaning: "Thanks a lot, have a great day",
      tip: "Pronounce the double 'z' clearly in 'Grazie'.",
    },
    {
      phrase: "Mi scusi, dov'è la stazione",
      meaning: "Excuse me, where is the station?",
      tip: "Keep your tone polite and rising at the end.",
    },
  ],
  Japanese: [
    {
      phrase: "Ohayou gozaimasu, koohii o kudasai",
      meaning: "Good morning, coffee please",
      tip: "Keep every syllable balanced and unhurried.",
    },
    {
      phrase: "Arigatou gozaimasu, mata ne",
      meaning: "Thank you very much, see you later",
      tip: "Say 'arigatou' evenly with gentle warmth.",
    },
    {
      phrase: "Sumimasen, eki wa doko desu ka",
      meaning: "Excuse me, where is the station?",
      tip: "Rise slightly on 'ka' at the end.",
    },
  ],
  English: [
    {
      phrase: "Good morning, could I have a coffee please",
      meaning: "Polite everyday café order",
      tip: "Link 'could I' smoothly without rushing.",
    },
    {
      phrase: "Thank you so much, have a wonderful day",
      meaning: "Warm everyday gratitude",
      tip: "Stress 'so much' and 'wonderful' for natural rhythm.",
    },
    {
      phrase: "Excuse me, how do I get to the station",
      meaning: "Asking politely for directions",
      tip: "Pause lightly after 'Excuse me'.",
    },
  ],
};

const VOCAB_DATA: Record<TargetLanguage, VocabCard[]> = {
  French: [
    {
      term: "Bonjour",
      partOfSpeech: "Greeting",
      translation: "Hello / Good day",
      example: "Bonjour! Comment allez-vous aujourd'hui ?",
    },
    {
      term: "S'il vous plaît",
      partOfSpeech: "Polite phrase",
      translation: "Please",
      example: "Un croissant, s'il vous plaît.",
    },
    {
      term: "Merci beaucoup",
      partOfSpeech: "Expression",
      translation: "Thank you very much",
      example: "Merci beaucoup pour votre aide.",
    },
    {
      term: "L'addition",
      partOfSpeech: "Noun",
      translation: "The bill / check",
      example: "Excusez-moi, l'addition s'il vous plaît.",
    },
    {
      term: "Enchanté",
      partOfSpeech: "Adjective",
      translation: "Nice to meet you",
      example: "Je m'appelle Kane, enchanté !",
    },
  ],
  Spanish: [
    {
      term: "Buenos días",
      partOfSpeech: "Greeting",
      translation: "Good morning",
      example: "¡Buenos días! ¿Cómo estás?",
    },
    {
      term: "Por favor",
      partOfSpeech: "Polite phrase",
      translation: "Please",
      example: "Un vaso de agua, por favor.",
    },
    {
      term: "La cuenta",
      partOfSpeech: "Noun",
      translation: "The bill",
      example: "¿Nos trae la cuenta, por favor?",
    },
    {
      term: "Disculpe",
      partOfSpeech: "Verb",
      translation: "Excuse me",
      example: "Disculpe, ¿dónde está el museo?",
    },
    {
      term: "Mucho gusto",
      partOfSpeech: "Expression",
      translation: "Nice to meet you",
      example: "Hola, soy Kane. ¡Mucho gusto!",
    },
  ],
  German: [
    {
      term: "Guten Tag",
      partOfSpeech: "Greeting",
      translation: "Hello / Good day",
      example: "Guten Tag! Wie geht es Ihnen?",
    },
    {
      term: "Bitte schön",
      partOfSpeech: "Polite phrase",
      translation: "Please / You're welcome",
      example: "Einen Tee, bitte schön.",
    },
    {
      term: "Die Rechnung",
      partOfSpeech: "Noun",
      translation: "The bill",
      example: "Die Rechnung, bitte.",
    },
    {
      term: "Entschuldigung",
      partOfSpeech: "Noun",
      translation: "Excuse me / Sorry",
      example: "Entschuldigung, sprechen Sie Englisch?",
    },
    {
      term: "Freut mich",
      partOfSpeech: "Expression",
      translation: "Nice to meet you",
      example: "Ich bin Kane, freut mich!",
    },
  ],
  Italian: [
    {
      term: "Buongiorno",
      partOfSpeech: "Greeting",
      translation: "Good morning",
      example: "Buongiorno! Come sta oggi?",
    },
    {
      term: "Per favore",
      partOfSpeech: "Polite phrase",
      translation: "Please",
      example: "Un caffè macchiato, per favore.",
    },
    {
      term: "Il conto",
      partOfSpeech: "Noun",
      translation: "The bill",
      example: "Scusi, posso avere il conto?",
    },
    {
      term: "Mi scusi",
      partOfSpeech: "Expression",
      translation: "Excuse me",
      example: "Mi scusi, dov'è la piazza?",
    },
    {
      term: "Piacere",
      partOfSpeech: "Expression",
      translation: "Nice to meet you",
      example: "Sono Kane, molto piacere!",
    },
  ],
  Japanese: [
    {
      term: "Konnichiwa",
      partOfSpeech: "Greeting",
      translation: "Hello / Good afternoon",
      example: "Konnichiwa! Ogenki desu ka?",
    },
    {
      term: "Onegaishimasu",
      partOfSpeech: "Polite phrase",
      translation: "Please",
      example: "Mizu o onegaishimasu.",
    },
    {
      term: "Okaikei",
      partOfSpeech: "Noun",
      translation: "The bill / check",
      example: "Sumimasen, okaikei onegaishimasu.",
    },
    {
      term: "Sumimasen",
      partOfSpeech: "Expression",
      translation: "Excuse me / Sorry",
      example: "Sumimasen, chotto ii desu ka?",
    },
    {
      term: "Hajimemashite",
      partOfSpeech: "Expression",
      translation: "Nice to meet you",
      example: "Hajimemashite, Kane desu.",
    },
  ],
  English: [
    {
      term: "Serene",
      partOfSpeech: "Adjective",
      translation: "Calm, peaceful, and untroubled",
      example: "We enjoyed a serene morning walk by the river.",
    },
    {
      term: "Articulate",
      partOfSpeech: "Adjective / Verb",
      translation: "Expressing ideas clearly and effectively",
      example: "She gave an articulate summary of the plan.",
    },
    {
      term: "Gratitude",
      partOfSpeech: "Noun",
      translation: "Thankfulness and appreciation",
      example: "He expressed his gratitude for the warm welcome.",
    },
    {
      term: "Fluency",
      partOfSpeech: "Noun",
      translation: "Smooth, effortless speech or writing",
      example: "Daily five-minute drills build speaking fluency.",
    },
    {
      term: "Polite",
      partOfSpeech: "Adjective",
      translation: "Showing courteous and considerate manners",
      example: "Adding 'could I' makes a request sound polite.",
    },
  ],
};

function getChoiceQuestions(
  skill: Exclude<SkillInterest, "Speaking" | "Vocabulary">,
  language: TargetLanguage
): ChoiceQuestion[] {
  if (skill === "Listening") {
    if (language === "French") {
      return [
        {
          prompt: "Listen to the café order. What did the speaker ask for?",
          audioSentence: "Bonjour, je voudrais un café crème et un croissant, s'il vous plaît.",
          options: [
            "A coffee with cream and a croissant",
            "Two glasses of orange juice",
            "The bill and a table outside",
          ],
          correctIndex: 0,
          explanation: "'un café crème et un croissant' means a coffee with cream and a croissant.",
        },
        {
          prompt: "Listen to the reply. When is the train arriving?",
          audioSentence: "Le train arrive à dix heures.",
          options: [
            "At eight o'clock",
            "At ten o'clock",
            "At noon",
          ],
          correctIndex: 1,
          explanation: "'à dix heures' means at ten o'clock.",
        },
        {
          prompt: "Listen to the polite question. What is the speaker asking for?",
          audioSentence: "Excusez-moi, l'addition s'il vous plaît.",
          options: [
            "Directions to the metro",
            "A menu in English",
            "The bill / check",
          ],
          correctIndex: 2,
          explanation: "'l'addition' is the bill at a café or restaurant.",
        },
      ];
    }

    return [
      {
        prompt: `Listen to this ${language} café greeting. What is the speaker doing?`,
        audioSentence:
          language === "Spanish"
            ? "Hola, quiero un café con leche y una tostada, por favor."
            : language === "German"
              ? "Guten Morgen, ich möchte einen Kaffee und ein Brötchen, bitte."
              : language === "Italian"
                ? "Buongiorno, vorrei un cappuccino e un cornetto, per favore."
                : language === "Japanese"
                  ? "Ohayou gozaimasu. Koohii to pan o kudasai."
                  : "Good morning! Could I have a coffee and a warm croissant, please?",
        options: [
          "Ordering a coffee and breakfast politely",
          "Asking for directions to the airport",
          "Cancelling a hotel reservation",
        ],
        correctIndex: 0,
        explanation: "The speaker uses a morning greeting and orders coffee politely.",
      },
      {
        prompt: "Listen to the time expression. Which time of day fits best?",
        audioSentence: "Let's meet at ten o'clock tomorrow morning near the park.",
        options: [
          "Late at night",
          "10:00 AM tomorrow morning",
          "Next Friday evening",
        ],
        correctIndex: 1,
        explanation: "'ten o'clock tomorrow morning' refers to 10:00 AM.",
      },
      {
        prompt: "Listen to the closing phrase. What does the speaker mean?",
        audioSentence: "Thank you very much for your help today. Have a great day!",
        options: [
          "They are asking a follow-up question",
          "They are expressing gratitude and saying goodbye",
          "They did not hear the answer",
        ],
        correctIndex: 1,
        explanation: "Thanking someone and wishing them a great day closes a polite chat.",
      },
    ];
  }

  if (skill === "Reading") {
    const passage =
      language === "French"
        ? "Le matin, Camille aime marcher jusqu'au petit café du coin. Elle commande toujours un café allongé et lit quelques pages de son livre avant d'aller travailler."
        : "Every morning, Maya walks ten minutes to a quiet corner café. She orders a warm tea, writes three new vocabulary words in her notebook, and reviews them before work.";

    if (language === "French") {
      return [
        {
          passage,
          prompt: "Where does Camille like to walk in the morning?",
          options: [
            "To the corner café",
            "To the train station",
            "To the library",
          ],
          correctIndex: 0,
          explanation: "'au petit café du coin' means to the little corner café.",
        },
        {
          passage,
          prompt: "What does Camille always order?",
          options: [
            "A hot chocolate",
            "An espresso / long black coffee (café allongé)",
            "Orange juice",
          ],
          correctIndex: 1,
          explanation: "'Elle commande toujours un café allongé' tells us what she orders.",
        },
        {
          passage,
          prompt: "What does she do before going to work?",
          options: [
            "She calls her friend",
            "She buys groceries",
            "She reads a few pages of her book",
          ],
          correctIndex: 2,
          explanation: "'lit quelques pages de son livre' means reads a few pages of her book.",
        },
      ];
    }

    return [
      {
        passage,
        prompt: "How long does Maya walk to reach the café?",
        options: ["Ten minutes", "Thirty minutes", "One hour"],
        correctIndex: 0,
        explanation: "The passage states she walks ten minutes to the corner café.",
      },
      {
        passage,
        prompt: "What does Maya write in her notebook?",
        options: [
          "Her grocery list",
          "Three new vocabulary words",
          "Meeting times",
        ],
        correctIndex: 1,
        explanation: "She writes three new vocabulary words in her notebook each morning.",
      },
      {
        passage,
        prompt: "When does Maya review her new words?",
        options: ["After dinner", "Before work", "Late at night"],
        correctIndex: 1,
        explanation: "She reviews them at the café before work.",
      },
    ];
  }

  if (skill === "Writing") {
    if (language === "French") {
      return [
        {
          prompt: "Which sentence politely asks for a coffee in French?",
          options: [
            "Je voudrais un café, s'il vous plaît.",
            "Donne moi café vite.",
            "Café est moi vouloir.",
          ],
          correctIndex: 0,
          explanation: "'Je voudrais..., s'il vous plaît' is the natural polite way to order.",
        },
        {
          prompt: "Choose the best transition to finish: 'Ce matin, j'ai étudié, ___ je suis prêt.'",
          options: ["et maintenant", "hier soir", "jamais"],
          correctIndex: 0,
          explanation: "'et maintenant' ('and now') connects your morning study to being ready.",
        },
        {
          prompt: "Which closing sounds warm and natural in a short note?",
          options: [
            "Merci beaucoup et bonne journée !",
            "Au revoir moi fini.",
            "Pas merci salut.",
          ],
          correctIndex: 0,
          explanation: "'Merci beaucoup et bonne journée !' is polite and idiomatic.",
        },
      ];
    }

    return [
      {
        prompt: "Pick the clearest, most natural sentence:",
        options: [
          "Yesterday I went for a calm walk and drank coffee.",
          "Yesterday I am go to walk and coffee drink.",
          "Walking yesterday me had coffee.",
        ],
        correctIndex: 0,
        explanation: "Simple past ('went', 'drank') matches 'Yesterday' cleanly.",
      },
      {
        prompt: "Choose the most polite phrasing for a café order:",
        options: [
          "Give me a tea now.",
          "Could I have a cup of tea, please?",
          "I need tea immediately.",
        ],
        correctIndex: 1,
        explanation: "'Could I have..., please?' sounds warm and courteous.",
      },
      {
        prompt: "Complete the sentence naturally: 'After my morning practice, I felt ___.'",
        options: [
          "more confident and ready to speak",
          "confidently speaking ready",
          "to confident and speaking",
        ],
        correctIndex: 0,
        explanation: "Adjectives ('confident', 'ready') follow the linking verb 'felt'.",
      },
    ];
  }

  // Grammar
  if (language === "French") {
    return [
      {
        prompt: "Choose the correct article: 'Je prends ___ croissant.'",
        options: ["un", "une", "des"],
        correctIndex: 0,
        explanation: "'croissant' is masculine singular, so it takes 'un'.",
      },
      {
        prompt: "Complete the verb form: 'Nous ___ français tous les jours.'",
        options: ["parle", "parlons", "parlent"],
        correctIndex: 1,
        explanation: "With 'nous', present-tense -er verbs end in '-ons' ('parlons').",
      },
      {
        prompt: "Choose the polite pronoun: 'Comment allez-___ ?'",
        options: ["tu", "vous", "il"],
        correctIndex: 1,
        explanation: "'allez' pairs with 'vous' in polite speech.",
      },
    ];
  }

  return [
    {
      prompt: "Choose the correct past tense: 'This morning, I ___ five new words.'",
      options: ["learn", "learned", "learning"],
      correctIndex: 1,
      explanation: "'This morning' refers to a finished time, so past tense 'learned' fits best.",
    },
    {
      prompt: "Pick the correct preposition: 'I study for ten minutes ___ the morning.'",
      options: ["in", "on", "at"],
      correctIndex: 0,
      explanation: "We say 'in the morning', 'in the afternoon', and 'at night'.",
    },
    {
      prompt: "Choose the right verb agreement: 'Small daily practice ___ big results.'",
      options: ["build", "builds", "building"],
      correctIndex: 1,
      explanation: "Singular uncountable subject 'practice' takes singular verb 'builds'.",
    },
  ];
}

function normalizeForSimilarity(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function computeSimilarity(target: string, attempt: string): number {
  const normTarget = normalizeForSimilarity(target);
  const normAttempt = normalizeForSimilarity(attempt);
  if (!normAttempt || !normTarget) return 0;
  if (normAttempt === normTarget) return 1;

  const targetWords = normTarget.split(" ");
  const attemptWords = new Set(normAttempt.split(" "));
  let matchedWords = 0;
  for (const w of targetWords) {
    if (attemptWords.has(w)) {
      matchedWords += 1;
    }
  }
  const wordScore = matchedWords / targetWords.length;

  // Bigram overlap fallback for short phrases or slight typos
  const bigrams = (s: string) => {
    const out: string[] = [];
    for (let i = 0; i < s.length - 1; i++) {
      out.push(s.slice(i, i + 2));
    }
    return out;
  };
  const b1 = bigrams(normTarget);
  const b2 = bigrams(normAttempt);
  if (b1.length === 0 || b2.length === 0) return wordScore;
  const pool = [...b2];
  let bigramHits = 0;
  for (const g of b1) {
    const idx = pool.indexOf(g);
    if (idx !== -1) {
      bigramHits += 1;
      pool.splice(idx, 1);
    }
  }
  const dice = (2 * bigramHits) / (b1.length + b2.length);
  return Math.max(wordScore, dice);
}

function speakText(text: string, langCode: string, onEnd?: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = 0.92;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

const SKILL_ICONS: Record<SkillInterest, typeof Mic> = {
  Speaking: Mic,
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Vocabulary: Layers,
  Grammar: FileText,
};

export function PracticeExerciseScreen({
  skill,
  targetLanguage,
  onBack,
  onComplete,
}: PracticeExerciseScreenProps) {
  const Icon = SKILL_ICONS[skill];
  const langCode = LANG_CODES[targetLanguage];

  // Shared step & completion state
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  // Speaking state
  const speakingPrompts = useMemo(
    () => SPEAKING_DATA[targetLanguage],
    [targetLanguage]
  );
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [typedAttempt, setTypedAttempt] = useState("");
  const [speakingFeedback, setSpeakingFeedback] = useState<{
    passed: boolean;
    scorePct: number;
    message: string;
  } | null>(null);
  const [speechUnavailableMsg, setSpeechUnavailableMsg] = useState<string | null>(
    null
  );
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  // Vocabulary state
  const vocabCards = useMemo(() => VOCAB_DATA[targetLanguage], [targetLanguage]);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [learningCount, setLearningCount] = useState(0);

  // Multiple-choice state (Listening, Reading, Writing, Grammar)
  const choiceQuestions = useMemo(() => {
    if (skill === "Speaking" || skill === "Vocabulary") return [];
    return getChoiceQuestions(skill, targetLanguage);
  }, [skill, targetLanguage]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const totalSteps =
    skill === "Speaking"
      ? speakingPrompts.length
      : skill === "Vocabulary"
        ? vocabCards.length
        : choiceQuestions.length;

  useEffect(() => {
    setStepIndex(0);
    setFinished(false);
    setTranscript("");
    setTypedAttempt("");
    setSpeakingFeedback(null);
    setSpeechUnavailableMsg(null);
    setFlipped(false);
    setKnownCount(0);
    setLearningCount(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setShowTranscript(false);
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [skill, targetLanguage]);

  const progressPct = finished
    ? 100
    : Math.round((stepIndex / Math.max(1, totalSteps)) * 100);

  // Evaluate Speaking response (from voice OR typed fallback)
  const evaluateSpeaking = (attemptText: string) => {
    const clean = attemptText.trim();
    if (!clean) return;
    const target = speakingPrompts[stepIndex].phrase;
    const score = computeSimilarity(target, clean);
    const scorePct = Math.round(score * 100);
    const passed = score >= 0.5;
    setTranscript(clean);
    setSpeakingFeedback({
      passed,
      scorePct,
      message: passed
        ? `Nice job! ${scorePct}% match with the target phrase.`
        : `Close (${scorePct}% match). Try saying or typing the full phrase again!`,
    });
  };

  const handleToggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setSpeechUnavailableMsg(
        "Voice recognition isn't available in this browser — type what you would say below."
      );
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = langCode;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || "";
        setIsListening(false);
        if (spoken.trim()) {
          setTypedAttempt(spoken);
          evaluateSpeaking(spoken);
        } else {
          setSpeechUnavailableMsg(
            "Didn't catch that clearly — try the mic again or type what you would say below."
          );
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setSpeechUnavailableMsg(
          "Microphone access was unavailable — type what you would say below to complete."
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      setSpeechUnavailableMsg(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechUnavailableMsg(
        "Could not start the microphone — type what you would say below."
      );
    }
  };

  const handleTypedSpeakingSubmit = (e: FormEvent) => {
    e.preventDefault();
    evaluateSpeaking(typedAttempt);
  };

  const handleNextSpeaking = () => {
    recognitionRef.current?.abort();
    setIsListening(false);
    setTranscript("");
    setTypedAttempt("");
    setSpeakingFeedback(null);
    setSpeechUnavailableMsg(null);
    if (stepIndex + 1 < speakingPrompts.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handleVocabRate = (known: boolean) => {
    if (known) {
      setKnownCount((prev) => prev + 1);
    } else {
      setLearningCount((prev) => prev + 1);
    }
    setFlipped(false);
    if (stepIndex + 1 < vocabCards.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === choiceQuestions[stepIndex].correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNextChoice = () => {
    setSelectedOption(null);
    setShowTranscript(false);
    setIsPlayingAudio(false);
    if (stepIndex + 1 < choiceQuestions.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handlePlayAudio = (sentence: string) => {
    setIsPlayingAudio(true);
    const started = speakText(sentence, langCode, () => setIsPlayingAudio(false));
    if (!started) {
      setIsPlayingAudio(false);
      setShowTranscript(true);
    }
  };

  return (
    <div className="relative flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Non-scrolling Top Header */}
      <header className="flex-none aurora-sticky-header px-5 pt-4 pb-3 border-b border-white/70 caret-transparent">
        <div className="grid grid-cols-[44px_1fr_auto] items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#18182B] shadow-[0_8px_20px_-6px_rgba(102,88,176,0.18)] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#EFEAFF] text-[#7C5CFF] flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 text-left">
              <h1 className="text-[15.5px] font-bold text-[#18182B] truncate leading-tight">
                {`${skill} Practice`}
              </h1>
              <p className="text-[12px] font-medium text-[#7C7B96] leading-tight">
                {targetLanguage}
              </p>
            </div>
          </div>

          <span className="text-[12.5px] font-bold text-[#7C5CFF] tabular-nums px-2">
            {finished ? `${totalSteps} / ${totalSteps}` : `${stepIndex + 1} / ${totalSteps}`}
          </span>
        </div>

        {/* Smooth Progress Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-[#EAE5FF] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B5A0FF] via-[#8E73FF] to-[#7C5CFF] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Scrollable Exercise Body */}
      <div className="flex-1 min-h-0 overflow-y-auto phone-scroll px-5 py-5 pb-12">
        <div className="max-w-[520px] mx-auto">
          {finished ? (
            /* Exercise Completion Card */
            <div className="aurora-glass-card rounded-[28px] p-6 text-center space-y-4">
              <div className="mx-auto w-20 h-20 rounded-[24px] bg-gradient-to-br from-[#F1ECFF] via-[#EDF5FF] to-[#FFF0E7] flex items-center justify-center shadow-sm">
                <ButterflyLogo size="lg" />
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#7C5CFF] mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Exercise Complete</span>
                </div>
                <h2 className="text-[22px] font-extrabold text-[#18182B] tracking-tight">
                  {`Well done on ${skill}!`}
                </h2>
                <p className="text-[14px] text-[#6E6D89] mt-1.5 leading-relaxed">
                  {skill === "Vocabulary"
                    ? `Reviewed ${vocabCards.length} flashcards (${knownCount} known, ${learningCount} still learning).`
                    : skill === "Speaking"
                      ? `Completed all ${speakingPrompts.length} speaking prompts.`
                      : `Answered ${correctCount} of ${choiceQuestions.length} questions accurately.`}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-2xl bg-[#F6F4FF] p-3">
                  <p className="text-[16px] font-extrabold text-[#7C5CFF] tabular-nums">
                    +5m
                  </p>
                  <p className="text-[12px] font-medium text-[#6E6D89]">
                    Daily Goal
                  </p>
                </div>
                <div className="rounded-2xl bg-[#E9FAF2] p-3">
                  <p className="text-[16px] font-extrabold text-[#2EC486] tabular-nums">
                    +6
                  </p>
                  <p className="text-[12px] font-medium text-[#6E6D89]">
                    Words
                  </p>
                </div>
                <div className="rounded-2xl bg-[#ECF5FF] p-3">
                  <p className="text-[16px] font-extrabold text-[#3B9EFF] tabular-nums">
                    +25
                  </p>
                  <p className="text-[12px] font-medium text-[#6E6D89]">
                    XP Earned
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onComplete(skill, `${skill} Practice`)}
                className="w-full min-h-[50px] rounded-[22px] aurora-btn-primary font-bold text-[15px] active:scale-[0.98] transition-all cursor-pointer"
              >
                Save Progress &amp; Finish
              </button>
            </div>
          ) : skill === "Speaking" ? (
            /* SPEAKING EXERCISE */
            <div className="space-y-4">
              <div className="aurora-glass-card rounded-[26px] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-[#7C5CFF]">
                    Say this phrase aloud
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(speakingPrompts[stepIndex].phrase, langCode)
                    }
                    className="min-h-[36px] px-3 rounded-full bg-[#F2EEFF] text-[#5B3FD9] text-[12.5px] font-semibold flex items-center gap-1.5 hover:bg-[#EAE3FF] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Phrase</span>
                  </button>
                </div>

                <p className="text-[19px] sm:text-[21px] font-extrabold text-[#18182B] leading-snug">
                  {speakingPrompts[stepIndex].phrase}
                </p>
                <p className="text-[14px] font-medium text-[#5C5B75]">
                  {speakingPrompts[stepIndex].meaning}
                </p>
                <p className="text-[12.5px] text-[#7C7B96]">
                  {speakingPrompts[stepIndex].tip}
                </p>
              </div>

              {/* Microphone Action */}
              <div className="aurora-glass-card rounded-[26px] p-5 space-y-4">
                <div className="flex flex-col items-center text-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={isListening ? "Stop microphone" : "Start microphone"}
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isListening
                        ? "bg-[#E11D48] text-white shadow-[0_12px_28px_rgba(225,29,72,0.38)] animate-pulse"
                        : "aurora-btn-primary hover:scale-105 active:scale-95"
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-6 h-6" />
                    ) : (
                      <Mic className="w-6 h-6" />
                    )}
                  </button>
                  <p className="text-[13.5px] font-semibold text-[#3C3B57]">
                    {isListening
                      ? "Listening... tap to stop"
                      : "Tap mic to speak"}
                  </p>
                </div>

                {speechUnavailableMsg && (
                  <p className="text-[13px] font-medium text-[#5B3FD9] bg-[#F4F0FF] rounded-2xl px-3.5 py-2.5 text-center">
                    {speechUnavailableMsg}
                  </p>
                )}

                {/* Always-available Type Fallback */}
                <form onSubmit={handleTypedSpeakingSubmit} className="space-y-2.5">
                  <label className="block text-[12.5px] font-bold text-[#6E6D89]">
                    Or type what you would say
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={typedAttempt}
                      onChange={(e) => setTypedAttempt(e.target.value)}
                      placeholder="Type the phrase here..."
                      className="flex-1 min-w-0 min-h-[46px] rounded-2xl bg-[#F7F6FC] px-4 text-[14px] text-[#18182B] placeholder:text-[#9897B2] ring-1 ring-[#EAE6FA] focus:outline-none focus:ring-2 focus:ring-[#7C5CFF]"
                    />
                    <button
                      type="submit"
                      disabled={!typedAttempt.trim()}
                      className="min-h-[46px] px-4 rounded-2xl bg-[#EFEAFF] text-[#5B3FD9] font-bold text-[14px] hover:bg-[#E4DBFF] disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      Check
                    </button>
                  </div>
                </form>

                {/* Transcript & Similarity Feedback */}
                {speakingFeedback && (
                  <div
                    className={`rounded-2xl p-4 space-y-1.5 ${
                      speakingFeedback.passed
                        ? "bg-[#E9FAF2] text-[#166534] ring-1 ring-[#BBF7D0]"
                        : "bg-[#FFF5EB] text-[#9A3412] ring-1 ring-[#FED7AA]"
                    }`}
                  >
                    <p className="text-[13px] font-semibold">
                      {`You said: "${transcript}"`}
                    </p>
                    <p className="text-[13.5px] font-bold flex items-center gap-1.5">
                      {speakingFeedback.passed ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{speakingFeedback.message}</span>
                    </p>
                  </div>
                )}

                {speakingFeedback && (
                  <button
                    type="button"
                    onClick={handleNextSpeaking}
                    className="w-full min-h-[48px] rounded-2xl aurora-btn-primary font-bold text-[14.5px] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {stepIndex + 1 < speakingPrompts.length
                        ? "Next Phrase"
                        : "Finish Speaking Practice"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : skill === "Vocabulary" ? (
            /* VOCABULARY FLASHCARDS */
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1 text-[12.5px] font-semibold text-[#6E6D89]">
                <span>{`Card ${stepIndex + 1} of ${vocabCards.length}`}</span>
                <span className="tabular-nums text-[#7C5CFF]">
                  {`${knownCount} known · ${learningCount} still learning`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((prev) => !prev)}
                className="w-full aurora-glass-card rounded-[28px] p-6 min-h-[230px] flex flex-col items-center justify-center text-center cursor-pointer hover:-translate-y-0.5 transition-all relative"
              >
                <span className="text-[12px] font-bold text-[#7C5CFF] mb-2">
                  {flipped ? "Meaning & Example" : vocabCards[stepIndex].partOfSpeech}
                </span>

                {!flipped ? (
                  <>
                    <h2 className="text-[26px] sm:text-[30px] font-extrabold text-[#18182B] tracking-tight">
                      {vocabCards[stepIndex].term}
                    </h2>
                    <p className="text-[13.5px] text-[#7C7B96] mt-4 flex items-center gap-1.5">
                      <RotateCw className="w-4 h-4 text-[#7C5CFF]" />
                      <span>Tap card to flip</span>
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-[21px] font-extrabold text-[#18182B] leading-snug">
                      {vocabCards[stepIndex].translation}
                    </h2>
                    <p className="text-[14px] text-[#5C5B75] mt-3 leading-relaxed max-w-[340px]">
                      {`"${vocabCards[stepIndex].example}"`}
                    </p>
                    <p className="text-[12.5px] text-[#7C7B96] mt-4 flex items-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5 text-[#7C5CFF]" />
                      <span>Tap to flip back</span>
                    </p>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() =>
                    speakText(vocabCards[stepIndex].term, langCode)
                  }
                  className="min-h-[40px] px-4 rounded-full bg-white/90 text-[#5B3FD9] text-[13px] font-semibold ring-1 ring-[#E4DFFA] flex items-center gap-1.5 hover:bg-[#F5F2FF] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Pronunciation</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleVocabRate(false)}
                  className="min-h-[50px] rounded-2xl bg-white/95 text-[#18182B] font-bold text-[14px] ring-1 ring-[#E4DFFA] hover:bg-[#F7F4FF] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Still learning
                </button>

                <button
                  type="button"
                  onClick={() => handleVocabRate(true)}
                  className="min-h-[50px] rounded-2xl aurora-btn-primary font-bold text-[14px] flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Known</span>
                </button>
              </div>
            </div>
          ) : (
            /* LISTENING, READING, WRITING, GRAMMAR MULTIPLE-CHOICE EXERCISE */
            <div className="space-y-4">
              {choiceQuestions[stepIndex].passage && (
                <div className="aurora-glass-card rounded-[24px] p-4.5 space-y-1.5">
                  <span className="text-[12px] font-bold text-[#FF8C42]">
                    Reading Passage
                  </span>
                  <p className="text-[14.5px] leading-[1.6] text-[#1E1D38]">
                    {choiceQuestions[stepIndex].passage}
                  </p>
                </div>
              )}

              <div className="aurora-glass-card rounded-[26px] p-5 space-y-4">
                {choiceQuestions[stepIndex].audioSentence && (
                  <div className="rounded-2xl bg-[#F4F0FF] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handlePlayAudio(
                            choiceQuestions[stepIndex].audioSentence || ""
                          )
                        }
                        className="min-h-[44px] px-4 rounded-xl aurora-btn-primary font-bold text-[13.5px] flex items-center gap-2 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>
                          {isPlayingAudio ? "Playing..." : "Play Sentence"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowTranscript((prev) => !prev)}
                        className="min-h-[40px] px-3 rounded-xl text-[12.5px] font-semibold text-[#5B3FD9] hover:bg-white/70 cursor-pointer"
                      >
                        {showTranscript ? "Hide Text" : "Show Text"}
                      </button>
                    </div>

                    {showTranscript && (
                      <p className="text-[14px] font-medium text-[#1E1D38] pt-1">
                        {choiceQuestions[stepIndex].audioSentence}
                      </p>
                    )}
                  </div>
                )}

                <h2 className="text-[17px] font-bold text-[#18182B] leading-snug">
                  {choiceQuestions[stepIndex].prompt}
                </h2>

                <div className="space-y-2.5">
                  {choiceQuestions[stepIndex].options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect =
                      idx === choiceQuestions[stepIndex].correctIndex;
                    const hasAnswered = selectedOption !== null;

                    let cardStyle =
                      "bg-[#F7F6FC] text-[#18182B] ring-1 ring-[#EAE6FA] hover:bg-[#EFEAFF]";
                    if (hasAnswered) {
                      if (isCorrect) {
                        cardStyle =
                          "bg-[#E9FAF2] text-[#166534] ring-2 ring-[#2EC486]";
                      } else if (isSelected) {
                        cardStyle =
                          "bg-[#FFF1F2] text-[#9F1239] ring-2 ring-[#F43F5E]";
                      } else {
                        cardStyle = "bg-[#F7F6FC] text-[#8E8DA7] opacity-75";
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full min-h-[50px] px-4 py-3 rounded-2xl text-left text-[14px] font-semibold flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${cardStyle}`}
                      >
                        <span>{option}</span>
                        {hasAnswered && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-[#2EC486] shrink-0" />
                        )}
                        {hasAnswered && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-[#F43F5E] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="space-y-3 pt-1">
                    <div className="rounded-2xl bg-[#F6F4FF] px-4 py-3 text-[13.5px] text-[#4B3B96] leading-relaxed">
                      {choiceQuestions[stepIndex].explanation}
                    </div>
                    <button
                      type="button"
                      onClick={handleNextChoice}
                      className="w-full min-h-[48px] rounded-2xl aurora-btn-primary font-bold text-[14.5px] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>
                        {stepIndex + 1 < choiceQuestions.length
                          ? "Next Question"
                          : `Finish ${skill} Practice`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
