import { demoTest } from "@/lib/ai/demo";
import { generateJson, hasGeminiKey } from "@/lib/ai/gemini";
import { teacher, testPrompt, testSchema } from "@/lib/ai/prompts";
import { aiFailure, readTopic } from "@/lib/ai/route-helpers";
import type { Question } from "@/lib/types";

const QUESTION_COUNT = 8;

export async function POST(req: Request) {
  const parsed = await readTopic(req);
  if (parsed instanceof Response) return parsed;
  const { topic, body } = parsed;

  if (!hasGeminiKey()) return Response.json({ data: demoTest(), demo: true });

  const focus = Array.isArray(body.focus)
    ? body.focus.filter((f): f is string => typeof f === "string").slice(0, 5)
    : [];

  try {
    const raw = await generateJson<{ questions: Omit<Question, "id">[] }>({
      system: teacher(topic.lang),
      prompt: testPrompt(topic, QUESTION_COUNT, focus),
      schema: testSchema,
      temperature: 0.9,
    });
    const questions: Question[] = raw.questions.map((q, i) => ({
      ...q,
      id: `q${i + 1}`,
      options: q.type === "choice" ? q.options : undefined,
    }));
    return Response.json({ data: { questions }, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
