import { generateJson, hasClaudeKey } from "@/lib/ai/claude";
import { readingPrompt, readingSchema, teacher } from "@/lib/ai/prompts";
import { aiFailure, jsonError, readBody } from "@/lib/ai/route-helpers";
import { getLevel } from "@/lib/curriculum";
import { isLang } from "@/lib/languages";
import type { Reading } from "@/lib/reading";

export async function POST(req: Request) {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  if (!hasClaudeKey()) return jsonError("New texts need ANTHROPIC_API_KEY.", 503);

  const level = typeof body.level === "string" ? getLevel(body.level) : undefined;
  if (!level) return jsonError("Unknown level");
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 120) : "";
  const lang = isLang(body.lang) ? body.lang : "en";

  try {
    const raw = await generateJson<Omit<Reading, "id" | "level">>({
      system: teacher(lang),
      prompt: readingPrompt(lang, level.id, topic),
      schema: readingSchema,
      temperature: 0.9,
    });
    const plain = (s: string) => s.replace(/\*\*?|__/g, "");
    const data: Reading = {
      ...raw,
      text: plain(raw.text),
      title: plain(raw.title),
      id: `ai-${Date.now().toString(36)}`,
      lang,
      level: level.id,
      questions: raw.questions.map((q) => ({
        ...q,
        options: q.type === "truefalse" ? ["True", "False"] : q.type === "choice" ? q.options : undefined,
      })),
    };
    return Response.json({ data, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
