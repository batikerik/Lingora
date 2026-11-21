import { demoLesson } from "@/lib/ai/demo";
import { generateJson, hasGeminiKey } from "@/lib/ai/gemini";
import { lessonPrompt, lessonSchema, teacher } from "@/lib/ai/prompts";
import { aiFailure, readTopic } from "@/lib/ai/route-helpers";
import type { Lesson } from "@/lib/types";

export async function POST(req: Request) {
  const parsed = await readTopic(req);
  if (parsed instanceof Response) return parsed;
  const { topic } = parsed;

  if (!hasGeminiKey()) return Response.json({ data: demoLesson(topic), demo: true });

  try {
    const data = await generateJson<Lesson>({
      system: teacher(topic.lang),
      prompt: lessonPrompt(topic),
      schema: lessonSchema,
    });
    return Response.json({ data, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
