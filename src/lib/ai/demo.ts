import type { Topic } from "@/lib/curriculum";
import type { CheckResult, Lesson, Question, Test } from "@/lib/types";

// Placeholder content used when ANTHROPIC_API_KEY is missing, so the whole flow can be tried offline.

export function demoLesson(topic: Topic): Lesson {
  return {
    intro: `Это демо-урок по теме «${topic.title}». Когда будет подключён ключ Gemini, здесь появится настоящее объяснение темы простым языком.`,
    sections: [
      {
        heading: "What this topic covers",
        explanation: `Тема: ${topic.summary} В полной версии ИИ разберёт правила, сравнит их с русским языком и покажет примеры.`,
        examples: [
          { en: "I am a student.", ru: "Я студент." },
          { en: "She works in a bank.", ru: "Она работает в банке." },
        ],
      },
    ],
    mistakes: [
      { wrong: "She work in a bank.", right: "She works in a bank.", why: "В Present Simple с he/she/it к глаголу добавляется окончание -s." },
    ],
    summary: "Добавьте ANTHROPIC_API_KEY в .env.local, чтобы получать настоящие уроки.",
  };
}

export function demoTest(): Test {
  const questions: Omit<Question, "id">[] = [
    { type: "choice", prompt: "She ___ a doctor.", options: ["am", "is", "are"], answer: "is" },
    { type: "fill", prompt: "They ___ (live) in London.", answer: "live" },
    { type: "translate", prompt: "Я люблю чай.", answer: "I like tea." },
    { type: "fix", prompt: "He go to school every day.", answer: "He goes to school every day." },
  ];
  return { questions: questions.map((q, i) => ({ ...q, id: `q${i + 1}` })) };
}

const norm = (s: string) => s.trim().toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ");

export function demoCheck(questions: Question[], answers: Record<string, string>): CheckResult {
  const results = questions.map((q) => {
    const given = answers[q.id] ?? "";
    const correct = norm(given) === norm(q.answer);
    return {
      id: q.id,
      correct,
      correctAnswer: correct ? given : q.answer,
      mistake: correct ? "" : given,
      explanation: correct
        ? "Верно."
        : "Демо-режим сравнивает ответ буквально. С ключом Gemini здесь будет объяснение ошибки.",
    };
  });
  return { results, feedback: "Это демо-проверка. Подключите Gemini для подробного разбора ошибок." };
}
