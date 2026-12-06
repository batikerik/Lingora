import { demoCheck } from "@/lib/ai/demo";
import { generateJson, hasClaudeKey } from "@/lib/ai/claude";
import { checkPrompt, checkSchema, teacher } from "@/lib/ai/prompts";
import { aiFailure, jsonError, readTopic } from "@/lib/ai/route-helpers";
import type { CheckResult, Question } from "@/lib/types";

export async function POST(req: Request) {
  const parsed = await readTopic(req);
  if (parsed instanceof Response) return parsed;
  const { topic, body } = parsed;

  const questions = body.questions as Question[] | undefined;
  const answers = body.answers as Record<string, string> | undefined;
  if (!Array.isArray(questions) || !questions.length || typeof answers !== "object" || !answers) {
    return jsonError("questions and answers are required");
  }

  if (!hasClaudeKey()) return Response.json({ data: demoCheck(questions, answers), demo: true });

  try {
    const data = await generateJson<CheckResult>({
      system: teacher(topic.lang),
      prompt: checkPrompt(topic, questions, answers),
      schema: checkSchema,
      temperature: 0.2,
    });
    return Response.json({ data, demo: false });
  } catch (err) {
    return aiFailure(err);
  }
}
