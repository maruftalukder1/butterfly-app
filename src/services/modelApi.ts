// ============================================================================
// Butterfly AI Tutor — Model API Configuration
// ============================================================================
export const MODEL_API_URL = "https://butterfly-tutor.talukdermaruf9.workers.dev";
export const MODEL_API_TOKEN = ""; // optional, empty by default
// ============================================================================

export function isDemoMode(): boolean {
  return MODEL_API_URL.trim().length === 0;
}

function extractReplyFromPayload(payload: unknown): string {
  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;

    if (typeof record.reply === "string" && record.reply.trim()) {
      return record.reply.trim();
    }
    if (typeof record.response === "string" && record.response.trim()) {
      return record.response.trim();
    }
    if (typeof record.text === "string" && record.text.trim()) {
      return record.text.trim();
    }
    if (Array.isArray(record.data) && record.data.length > 0) {
      const first = record.data[0];
      if (typeof first === "string" && first.trim()) {
        return first.trim();
      }
      if (first && typeof first === "object") {
        return extractReplyFromPayload(first);
      }
    }
  }

  throw new Error("Unexpected response format from model endpoint.");
}

function buildDemoReply(userMessage: string): string {
  const normalized = userMessage.trim().toLowerCase();

  if (normalized.includes("speaking") || normalized.includes("pronounce")) {
    return "Let's practice speaking naturally! Try reading this aloud at a relaxed pace: 'Could I have a café crème and a warm croissant, please?' Focus on linking 'Could I' smoothly, and tell me how it felt.";
  }

  if (normalized.includes("vocabulary") || normalized.includes("words")) {
    return "Today's three crisp vocabulary builders: 1) 'Serene' — calm and peaceful (e.g., 'A serene morning walk'). 2) 'Articulate' — speaking clearly and effectively. 3) 'Fluency' — smooth, effortless expression. Try using one in a sentence!";
  }

  if (normalized.includes("french") || normalized.includes("café") || normalized.includes("cafe") || normalized.includes("bonjour")) {
    return "Très bien! In a Parisian café, you can say: 'Bonjour, je voudrais un café allongé, s'il vous plaît.' Try repeating that or asking for the bill ('L'addition, s'il vous plaît').";
  }

  if (normalized.includes("listening") || normalized.includes("reading") || normalized.includes("writing")) {
    return "Great choice! Let's sharpen that skill right now. Write two short sentences about what you plan to learn this week, and I'll refine your grammar and tone.";
  }

  if (normalized.includes("hello") || normalized.includes("hi") || normalized.includes("morning")) {
    return "Good morning, Kane! You're already 75% through today's goal. Want to warm up with a quick 2-minute conversation prompt or review Lesson 7 café phrases?";
  }

  if (userMessage.trim().length > 24) {
    return `Nice phrasing! Your sentence "${userMessage.trim()}" is clear and easy to follow. To sound even more natural, try varying your opening transition like "Earlier today..." or "To be honest...". Want to try one more?`;
  }

  return `Great thought! Let's build on "${userMessage.trim()}" — try expanding it into a full sentence with a time or feeling word (e.g. 'this morning', 'excited', or 'confident'), and I'll give you instant feedback.`;
}

export async function sendMessage(message: string): Promise<string> {
  const trimmed = message.trim();
  if (!trimmed) {
    throw new Error("Please enter a message first.");
  }

  const baseUrl = MODEL_API_URL.trim().replace(/\/+$/, "");

  if (!baseUrl) {
    // DEMO MODE when MODEL_API_URL is empty
    await new Promise((resolve) => setTimeout(resolve, 750));
    return buildDemoReply(trimmed);
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const token = MODEL_API_TOKEN.trim();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}/respond`, {
    method: "POST",
    headers,
    body: JSON.stringify({ message: trimmed }),
  });

  if (!response.ok) {
    throw new Error(`Model API returned ${response.status} ${response.statusText}`);
  }

  const json: unknown = await response.json();
  return extractReplyFromPayload(json);
}
