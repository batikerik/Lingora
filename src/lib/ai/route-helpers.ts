import "server-only";
import { getTopic, type Topic } from "@/lib/curriculum";
import { hasGeminiKey } from "@/lib/ai/gemini";
import { supabaseEnabled } from "@/lib/supabase/config";
import { createSupabaseServer, currentUserId } from "@/lib/supabase/server";

/** Bigger bodies are never needed by the app and would only make AI calls more expensive. */
const MAX_BODY_BYTES = 64_000;

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/**
 * Parses the JSON body, makes sure a signed-in user (or guest) sent it and counts the request against the
 * daily AI limits (supabase/schema.sql, use_ai_quota), so nobody can spend the whole Gemini quota.
 */
export async function readBody(req: Request): Promise<Record<string, unknown> | Response> {
  if (!(await currentUserId())) return jsonError("Please sign in first.", 401);

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return jsonError("Invalid request");
  }
  if (raw.length > MAX_BODY_BYTES) return jsonError("Request is too large.", 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError("Invalid JSON");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return jsonError("Invalid JSON");

  const limited = await checkAiQuota();
  if (limited) return limited;
  return body as Record<string, unknown>;
}

async function checkAiQuota(): Promise<Response | null> {
  if (!supabaseEnabled || !hasGeminiKey()) return null;
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.rpc("use_ai_quota");
  if (error) {
    // The limit table is missing or Supabase is down: keep the site working, but say so in the logs.
    console.error("use_ai_quota failed:", error.message);
    return null;
  }
  if (data === "user") return jsonError("You've reached today's AI limit. Come back tomorrow!", 429);
  if (data === "total") return jsonError("Lingora's AI is resting for today. Please try again tomorrow.", 429);
  return null;
}

export async function readTopic(req: Request): Promise<{ topic: Topic; body: Record<string, unknown> } | Response> {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const topic = typeof body.topicId === "string" ? getTopic(body.topicId) : undefined;
  if (!topic) return jsonError("Unknown topic", 404);
  return { topic, body };
}

export function aiFailure(err: unknown) {
  console.error(err);
  return jsonError(err instanceof Error ? err.message : "AI request failed", 502);
}
