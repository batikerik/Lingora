import { generateJson, hasClaudeKey } from "@/lib/ai/claude";
import { teacher, writingReviewPrompt, writingReviewSchema } from "@/lib/ai/prompts";
import { aiFailure, jsonError, readBody } from "@/lib/ai/route-helpers";
import { getLevel } from "@/lib/curriculum";
import { isLang } from "@/lib/languages";
import type { WritingReview } from "@/lib/practice";

export async function POST(req: Request) {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  if (!hasClaudeKey()) return jsonError("Writing review needs ANTHROPIC_API_KEY.", 503);

  const level = typeof body.level === "string" ? getLevel(body.level) : undefined;
  const lang = isLang(body.lang) ? body.lang : "en";
  const task = typeof body.task === "string" ? body.task.slice(0, 400) : "";
  const text = typeof body.text === "string" ? body.text.trim().slice(0, 2000) : "";
  if (!level || !task) return jsonError("Unknown level or task");
  if (!text) return jsonError("Write something first.");

  try {
    const data = await generateJson<WritingReview>({
      system: teacher(lang),
      prompt: writingReviewPrompt(lang, level.id, task, text),
      schema: writingReviewSchema,
      temperature: 0.3,
    });
    return Response.json({ data: { ...data, score: Math.max(1, Math.min(10, Math.round(data.score))) }, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
