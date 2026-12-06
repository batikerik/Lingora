import { generateJson, hasClaudeKey } from "@/lib/ai/claude";
import { practicePrompt, practiceSchemas, teacher } from "@/lib/ai/prompts";
import { aiFailure, jsonError, readBody } from "@/lib/ai/route-helpers";
import { getLevel } from "@/lib/curriculum";
import { isLang } from "@/lib/languages";
import { getPractice, type PackItem, type QuizItem } from "@/lib/practice";

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const strings = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === "string").slice(0, max) : [];

// Returns a pack of exercises of one type; the browser caches it and serves several sessions from it.
export async function POST(req: Request) {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  if (!hasClaudeKey()) return jsonError("Practice needs ANTHROPIC_API_KEY.", 503);

  const info = typeof body.type === "string" ? getPractice(body.type) : undefined;
  const level = typeof body.level === "string" ? getLevel(body.level) : undefined;
  const lang = isLang(body.lang) ? body.lang : "en";
  if (!info || !level) return jsonError("Unknown exercise or level");

  try {
    const raw = await generateJson<{ items: PackItem[] }>({
      system: teacher(lang),
      prompt: practicePrompt(info.id, lang, level.id, info.perPack, {
        exclude: strings(body.exclude, 80),
        focus: strings(body.focus, 5),
      }),
      schema: practiceSchemas[info.id],
      temperature: 0.9,
    });
    const strip = (s: string) => s.replace(/\*\*?/g, "");
    // The AI tends to put the right answer first, so options are shuffled here.
    const shuffleQuiz = (q: QuizItem): QuizItem => ({ ...q, options: shuffle(q.options) });
    const items = raw.items.map((item) => {
      if ("options" in item) return shuffleQuiz(item);
      if ("questions" in item) return { ...item, text: strip(item.text), questions: item.questions.map(shuffleQuiz) };
      if ("text" in item && typeof item.text === "string") return { ...item, text: strip(item.text) };
      return item;
    });
    return Response.json({ data: { items }, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
