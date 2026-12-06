import { generateJson, hasClaudeKey } from "@/lib/ai/claude";
import { reviewPrompt, reviewSchema, teacher } from "@/lib/ai/prompts";
import { aiFailure, jsonError, readBody } from "@/lib/ai/route-helpers";
import { getLevel } from "@/lib/curriculum";
import { isLang } from "@/lib/languages";
import { getScenario, type Turn } from "@/lib/speaking";
import type { SpeakingReview } from "@/lib/types";

export async function POST(req: Request) {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  if (!hasClaudeKey()) return jsonError("Speaking review needs ANTHROPIC_API_KEY.", 503);

  const level = typeof body.level === "string" ? getLevel(body.level) : undefined;
  const scenario = typeof body.scenario === "string" ? getScenario(body.scenario) : undefined;
  const turns = Array.isArray(body.turns)
    ? (body.turns as Turn[]).filter((t) => (t.role === "user" || t.role === "ai") && typeof t.text === "string")
    : [];
  if (!level || !scenario) return jsonError("Unknown level or scenario");
  if (!turns.some((t) => t.role === "user" && t.text.trim())) {
    return jsonError("You didn't say anything yet, so there is nothing to review.");
  }

  const lang = isLang(body.lang) ? body.lang : "en";

  try {
    const data = await generateJson<SpeakingReview>({
      system: teacher(lang),
      prompt: reviewPrompt(lang, level.id, scenario, turns.slice(-80)),
      schema: reviewSchema,
      temperature: 0.3,
    });
    return Response.json({ data, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
