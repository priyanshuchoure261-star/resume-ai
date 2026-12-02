/**
 * Unified Groq AI Client (Ultra-Fast Inference Engine)
 * Uses GROQ_API_KEY from environment variables (.env.local / Vercel Environment Variables).
 * Default model: 'qwen/qwen3.8-27b' (~500ms-1.2s response, JSON mode supported).
 */

const GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions";

function getGroqApiKey(): string {
  return process.env.GROQ_API_KEY?.trim() || "";
}

function getDefaultGroqModel(): string {
  return process.env.GROQ_MODEL?.trim() || "qwen/qwen3.8-27b";
}

export function isGroqConfigured(): boolean {
  return getGroqApiKey().length > 10;
}

export type GroqChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function callGroqChat({
  messages,
  system,
  maxTokens = 1200,
  temperature = 0.5,
  model,
  responseFormat,
}: {
  messages: Array<{ role: "user" | "assistant" | "system"; content: string }>;
  system?: string;
  maxTokens?: number;
  temperature?: number;
  model?: string;
  responseFormat?: "json_object";
}): Promise<string | null> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    return null;
  }

  const payloadMessages: GroqChatMessage[] = [];
  if (system) {
    payloadMessages.push({ role: "system", content: system });
  }
  messages.forEach((m) => {
    payloadMessages.push({ role: m.role, content: m.content });
  });

  const body: Record<string, unknown> = {
    model: model || getDefaultGroqModel(),
    messages: payloadMessages,
    max_tokens: maxTokens,
    temperature,
  };

  if (responseFormat === "json_object") {
    body.response_format = { type: "json_object" };
  }

  try {
    const res = await fetch(GROQ_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45000),
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn(`Groq chat returned status ${res.status}: ${errText.slice(0, 200)}`);
      return null;
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.error("Groq chat API error:", err);
    return null;
  }
}

export async function callGroqJSON<T = unknown>({
  prompt,
  system,
  maxTokens = 3500,
  model,
}: {
  prompt: string;
  system?: string;
  maxTokens?: number;
  model?: string;
}): Promise<T | null> {
  const systemText = system
    ? `${system}\nOutput strictly valid JSON only.`
    : "You are an expert AI assistant. Output strictly valid JSON only.";

  const content = await callGroqChat({
    messages: [{ role: "user", content: prompt }],
    system: systemText,
    maxTokens,
    temperature: 0.3,
    model,
    responseFormat: "json_object",
  });

  if (!content) return null;

  try {
    const clean = content.replace(/^```json\s*/i, "").replace(/\s*```$/, "").trim();
    return JSON.parse(clean) as T;
  } catch (err) {
    console.error("Groq JSON parse error:", err);
    return null;
  }
}
