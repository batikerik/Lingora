import "server-only";

const API_URL = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2023-06-01";
const DEFAULT_MODEL = "claude-sonnet-5-5";
const ATTEMPT_TIMEOUT_MS = 60_000;
const TOOL_NAME = "submit_result";

export function hasClaudeKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/**
 * The prompt schemas are written in Gemini's style ("OBJECT", "STRING", ...). Claude expects standard JSON Schema,
 * so the type names are lowercased here. Property names called "type" are left alone.
 */
function toJsonSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(toJsonSchema);
  if (!node || typeof node !== "object") return node;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node)) {
    if (key === "type" && typeof value === "string") {
      out[key] = value.toLowerCase();
    } else if (key === "properties" && value && typeof value === "object") {
      out[key] = Object.fromEntries(Object.entries(value).map(([name, sub]) => [name, toJsonSchema(sub)]));
    } else {
      out[key] = toJsonSchema(value);
    }
  }
  return out;
}

/**
 * Calls Claude and returns the result parsed into the shape described by `schema`.
 * The model is asked to answer through one tool, so the output matches the schema.
 * (Forcing a specific tool_choice is not supported by this model.)
 */
export async function generateJson<T>(opts: {
  system: string;
  prompt: string;
  schema: object;
  temperature?: number;
}): Promise<T> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": API_VERSION,
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || DEFAULT_MODEL,
      max_tokens: 8192,
      temperature: Math.min(opts.temperature ?? 0.7, 1),
      system: `${opts.system}\n\nAlways answer by calling the ${TOOL_NAME} tool.`,
      messages: [{ role: "user", content: opts.prompt }],
      tools: [
        {
          name: TOOL_NAME,
          description: "Return the result in the required structure.",
          input_schema: toJsonSchema(opts.schema),
        },
      ],
      tool_choice: { type: "auto" },
    }),
    signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Claude error ${res.status}: ${text.slice(0, 300)}`);
  }

  const json = await res.json();
  const block = json?.content?.find((b: { type?: string }) => b.type === "tool_use");
  if (!block?.input) throw new Error("Claude returned no structured result");
  return block.input as T;
}
