import "server-only";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/models";
/** Worth trying again or on another model: overloaded, rate-limited, or a retired model (404). */
const TRY_NEXT = new Set([404, 429, 500, 503, 504]);
/** A model that hasn't answered by now is probably stuck; move on to the next one. */
const ATTEMPT_TIMEOUT_MS = 40_000;

export function hasGeminiKey() {
  return Boolean(process.env.GEMINI_API_KEY);
}

/**
 * Calls Gemini and returns parsed JSON matching `schema`.
 * Swap this file to move to another provider — the rest of the app only sees generateJson.
 */
export async function generateJson<T>(opts: {
  system: string;
  prompt: string;
  schema: object;
  temperature?: number;
}): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  // A pinned fast model first, then the alias for Google's newest Flash, then the light model.
  // Each one gets a single try with a time limit, so one slow or retired model never blocks the app.
  const models = [
    ...new Set([process.env.GEMINI_MODEL || "gemini-3.5-flash", "gemini-flash-latest", "gemini-flash-lite-latest"]),
  ];

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    generationConfig: {
      temperature: opts.temperature ?? 0.7,
      responseMimeType: "application/json",
      responseSchema: opts.schema,
    },
  });

  let lastError = "The AI is busy right now. Please try again in a minute.";
  for (const model of models) {
    let res: Response;
    try {
      res = await fetch(`${API_URL}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      });
    } catch {
      continue; // Timed out or the network failed: try the next model.
    }
    if (!res.ok) {
      const text = await res.text();
      if (TRY_NEXT.has(res.status)) continue;
      lastError = `Gemini error ${res.status}: ${text.slice(0, 300)}`;
      break;
    }
    const json = await res.json();
    const text: string | undefined = json?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("");
    if (!text) continue;
    return JSON.parse(text) as T;
  }
  throw new Error(lastError);
}
