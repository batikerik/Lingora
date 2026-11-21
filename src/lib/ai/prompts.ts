import type { LevelId, Topic } from "@/lib/curriculum";
import { LANGUAGES, type Lang } from "@/lib/languages";
import { LEVEL_SPEECH, type Scenario, type Turn } from "@/lib/speaking";
import type { Question } from "@/lib/types";

const S = { type: "STRING" } as const;

/** Name of the language for prompts ("English", "Spanish"). */
const L = (lang: Lang) => LANGUAGES[lang].name;

export function teacher(lang: Lang) {
  return `You are a warm, precise ${L(lang)} teacher for Russian-speaking learners.
The language being taught: ${LANGUAGES[lang].forAi}.
All explanations, rules, reasons and feedback are written in clear, simple Russian.
All ${L(lang)} examples are natural, correct and modern.
Keep the language level of every ${L(lang)} example appropriate to the learner's CEFR level.
Never use Markdown headings; plain text only. You may use **bold** for key words.`;
}

export const lessonSchema = {
  type: "OBJECT",
  properties: {
    intro: S,
    sections: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          heading: S,
          explanation: S,
          examples: {
            type: "ARRAY",
            // "en" holds the example in the language being taught (the name is kept for saved lessons).
            items: { type: "OBJECT", properties: { en: S, ru: S }, required: ["en", "ru"] },
          },
        },
        required: ["heading", "explanation", "examples"],
      },
    },
    mistakes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { wrong: S, right: S, why: S },
        required: ["wrong", "right", "why"],
      },
    },
    regional: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { spain: S, argentina: S, note: S },
        required: ["spain", "argentina", "note"],
      },
    },
    summary: S,
  },
  required: ["intro", "sections", "mistakes", "summary"],
};

export function lessonPrompt(topic: Topic) {
  const lang = L(topic.lang);
  return `Write a ${lang} lesson for CEFR level ${topic.level}.
Topic: "${topic.title}" (${topic.kind}). Scope: ${topic.summary}

Structure:
- intro: 2–3 sentences in Russian — what this topic is and why it matters.
- sections: 3–5 sections. heading: a short heading in plain English (e.g. "Ser for permanent qualities"), never Russian words in Latin letters. explanation in Russian, simple and concrete,
  compare with Russian where it helps. 3–4 examples each: the field "en" is the example in ${lang}, "ru" its Russian translation.
- mistakes: 3–5 typical mistakes Russian speakers make on this topic (wrong ${lang}, correct ${lang}, why — in Russian).
${
  topic.lang === "es"
    ? `- regional: 1–4 differences between Spain and Argentina that matter for THIS topic (spain = the Spain form, argentina = the Rioplatense form, note = short Russian explanation). If the topic has no real difference, return an empty list.\n`
    : "- regional: always an empty list.\n"
}- summary: a short Russian recap the learner can remember.`;
}

export const testSchema = {
  type: "OBJECT",
  properties: {
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          type: { type: "STRING", enum: ["choice", "fill", "translate", "fix"] },
          prompt: S,
          options: { type: "ARRAY", items: S },
          answer: S,
        },
        required: ["type", "prompt", "answer"],
      },
    },
  },
  required: ["questions"],
};

export function testPrompt(topic: Topic, count: number, focus: string[]) {
  const lang = L(topic.lang);
  return `Create a ${lang} test of exactly ${count} questions for CEFR level ${topic.level}.
Topic: "${topic.title}" (${topic.kind}). Scope: ${topic.summary}
${focus.length ? `The learner recently made these mistakes — include questions that practise them:\n- ${focus.join("\n- ")}\n` : ""}
Mix the question types:
- "choice": a ${lang} sentence with a gap "___" or a question; give 3–4 options; answer is the exact correct option.
- "fill": a ${lang} sentence with one gap "___"; put the base form or hint in brackets if needed, e.g. "She ___ (go) to school."; answer is the word(s) for the gap.
- "translate": prompt is a Russian sentence; answer is one natural ${lang} translation.
- "fix": a ${lang} sentence that contains exactly one mistake related to the topic; answer is the full corrected sentence.
Every question must test this topic. Vary the vocabulary. Do not repeat sentences.
In "choice" questions exactly one option is correct; every other option must be clearly ungrammatical or wrong in that context, never just a less typical but still correct sentence.
${topic.lang === "es" ? "Use Spain Spanish in the expected answers.\n" : ""}Only "choice" questions have options.`;
}

export const checkSchema = {
  type: "OBJECT",
  properties: {
    results: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          id: S,
          correct: { type: "BOOLEAN" },
          correctAnswer: S,
          mistake: S,
          explanation: S,
        },
        required: ["id", "correct", "correctAnswer", "mistake", "explanation"],
      },
    },
    feedback: S,
  },
  required: ["results", "feedback"],
};

export function checkPrompt(topic: Topic, questions: Question[], answers: Record<string, string>) {
  const lang = L(topic.lang);
  const items = questions.map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    options: q.options,
    expectedAnswer: q.answer,
    learnerAnswer: answers[q.id] ?? "",
  }));
  return `Check a learner's ${lang} test. CEFR level ${topic.level}, topic "${topic.title}".

Rules:
- Judge meaning and grammar, not exact wording. For "translate" and "fix", any natural, correct ${lang} answer is correct even if it differs from expectedAnswer.
- Ignore capitalisation and a missing final full stop. A spelling mistake in a key word makes the answer wrong.
${
  topic.lang === "es"
    ? `- A missing written accent (é, á, í, ó, ú, ñ) is a mistake only if it changes the word (e.g. «el» vs «él», «si» vs «sí»); otherwise accept the answer and mention the accent in the explanation.
- Correct Argentine forms (voseo like «vos tenés», ustedes instead of vosotros, preterite instead of present perfect) are correct; say in the explanation that it is the Argentine variant.
`
    : ""
}- correctAnswer: the best correct answer (for correct answers, repeat the learner's answer).
- mistake: copy the exact wrong word or fragment from learnerAnswer (verbatim, so it can be highlighted). Empty string if correct or if the answer is empty.
- explanation (Russian): for wrong answers, say exactly what is wrong and which rule applies, in 1–3 sentences. For correct answers, a very short confirmation of the rule.
- feedback (Russian): 2–3 sentences overall — what is going well and what to review.
Return one result per question, in the same order, with the same id.

Questions:
${JSON.stringify(items, null, 2)}`;
}

const READING_LENGTH: Record<LevelId, string> = {
  A0: "60–90 words, very short simple sentences, only the most common words",
  A1: "100–140 words, short sentences, present tenses, everyday words",
  A2: "150–200 words, simple past and future forms allowed, everyday topics",
  B1: "220–280 words, natural language with some idioms and linking words",
  B2: "280–350 words, varied structures and a wider vocabulary",
  C1: "350–420 words, rich vocabulary, complex sentences, some idioms",
  C2: "400–480 words, sophisticated style, nuance and idiomatic language",
};

export const readingSchema = {
  type: "OBJECT",
  properties: {
    title: S,
    summary: S,
    focus: { type: "ARRAY", items: S },
    text: S,
    glossary: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { word: S, ru: S }, required: ["word", "ru"] },
    },
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          type: { type: "STRING", enum: ["choice", "truefalse", "gap"] },
          prompt: S,
          options: { type: "ARRAY", items: S },
          answer: S,
          explain: S,
        },
        required: ["type", "prompt", "answer", "explain"],
      },
    },
  },
  required: ["title", "summary", "focus", "text", "glossary", "questions"],
};

export function readingPrompt(lang: Lang, level: LevelId, topic: string) {
  const name = L(lang);
  return `Write an ORIGINAL ${name} reading text for a learner at CEFR level ${level}${topic ? ` about: ${topic}` : " on an interesting everyday topic of your choice"}.
Length and language: ${READING_LENGTH[level]}. Use paragraphs separated by a blank line. Make it engaging: a story, blog post, interview, email or article.
${lang === "es" ? "Write in Spain Spanish. You may include one character from Argentina who speaks with voseo, if it fits naturally.\n" : ""}The text is plain text: no Markdown, no asterisks, no bold.

Return:
- title (${name}), summary (one English sentence), focus (2–3 short English labels of the grammar/vocabulary the text practises).
- glossary: 6–8 useful words or phrases copied EXACTLY as they appear in the text, with a short Russian translation.
- questions: exactly 8, in this order, written in ${name}:
  3 × "choice": a comprehension question with 3 options; answer = the exact correct option.
  3 × "truefalse": a statement about the text; options ["True","False"]; answer "True" or "False". Mix both answers.
  2 × "gap": a sentence from the text (or close to it) with one word replaced by "___", with a hint in brackets if needed; answer = the single missing word.
- explain (Russian): one short sentence for every question — quote the part of the text that proves the answer, or the grammar rule for gaps.`;
}

// ---------- Practice packs ----------

const quizItem = {
  type: "OBJECT",
  properties: { prompt: S, options: { type: "ARRAY", items: S }, answer: S, explain: S },
  required: ["prompt", "options", "answer", "explain"],
};
const phraseItem = { type: "OBJECT", properties: { text: S, ru: S }, required: ["text", "ru"] };
const list = (items: object) => ({ type: "OBJECT", properties: { items: { type: "ARRAY", items } }, required: ["items"] });

export const practiceSchemas = {
  cards: list({
    type: "OBJECT",
    properties: { word: S, ru: S, example: S, exampleRu: S },
    required: ["word", "ru", "example", "exampleRu"],
  }),
  quiz: list(quizItem),
  listening: list(phraseItem),
  speaking: list(phraseItem),
  reading: list({
    type: "OBJECT",
    properties: { title: S, text: S, questions: { type: "ARRAY", items: quizItem } },
    required: ["title", "text", "questions"],
  }),
  writing: list({
    type: "OBJECT",
    properties: { task: S, example: S, minWords: { type: "INTEGER" } },
    required: ["task", "example", "minWords"],
  }),
};

const PHRASE_LENGTH: Record<LevelId, string> = {
  A0: "2–4 words",
  A1: "3–6 words",
  A2: "5–9 words",
  B1: "7–12 words",
  B2: "9–15 words",
  C1: "10–18 words",
  C2: "12–20 words",
};

export function practicePrompt(
  type: keyof typeof practiceSchemas,
  lang: Lang,
  level: LevelId,
  count: number,
  opts: { exclude?: string[]; focus?: string[] },
) {
  const name = L(lang);
  const variety = "Cover many different everyday topics; do not repeat ideas.";
  const spain = lang === "es" ? " Use Spain Spanish." : "";
  switch (type) {
    case "cards":
      return `Give ${count} useful ${name} words or short phrases for CEFR level ${level}, as flashcards.${spain}
word: the ${name} word${lang === "es" ? " (nouns with their article: el / la)" : ""}; ru: Russian translation; example: a short natural ${name} sentence using it; exampleRu: its Russian translation.
${variety}${opts.exclude?.length ? `\nDo NOT use any of these words: ${opts.exclude.slice(0, 80).join(", ")}.` : ""}`;
    case "quiz":
      return `Write ${count} quick multiple-choice ${name} questions for CEFR level ${level}, mixing grammar and vocabulary.${spain}
prompt: a ${name} sentence with a gap "___" or a short question; options: 3 or 4 choices; answer: the exact correct option; explain: one short Russian sentence why.
Exactly one option is correct; the others must be clearly wrong.${opts.focus?.length ? `\nInclude questions that practise these recent mistakes of the learner:\n- ${opts.focus.join("\n- ")}` : ""}
${variety}`;
    case "listening":
      return `Write ${count} natural spoken ${name} sentences for a listening exercise at CEFR level ${level}, each ${PHRASE_LENGTH[level]}.${spain}
text: the sentence (clear, common words, normal punctuation); ru: its Russian translation. Mix statements and questions. ${variety}`;
    case "speaking":
      return `Write ${count} useful ${name} phrases a learner at CEFR level ${level} would say out loud in daily life, each ${PHRASE_LENGTH[level]}.${spain}
text: the phrase; ru: its Russian translation. Avoid names and numbers (they are hard for speech recognition). ${variety}`;
    case "reading":
      return `Write ${count} very short ORIGINAL ${name} texts for CEFR level ${level} (A0–A1: 40–60 words, A2–B1: 70–100 words, B2+: 100–130 words).${spain}
Each has a title, plain text (no Markdown) and exactly 3 multiple-choice comprehension questions in ${name} (3 options each, answer = exact option, explain = short Russian sentence quoting the text).
Make each text a different genre: a message, a short story, a notice, a mini article.`;
    case "writing":
      return `Write ${count} short writing tasks for a learner of ${name} at CEFR level ${level}.
task: the instruction in Russian (e.g. «Напишите 2–3 предложения о том, что вы делали вчера»), suited to the level;
example: a short model answer in ${name}${spain ? " (Spain Spanish)" : ""}; minWords: a sensible minimum (A0: 5, A1: 15, A2: 25, B1: 40, B2: 60, C1+: 80).
${variety}`;
  }
}

export const writingReviewSchema = {
  type: "OBJECT",
  properties: {
    score: { type: "INTEGER" },
    corrected: S,
    mistakes: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { wrong: S, right: S, why: S }, required: ["wrong", "right", "why"] },
    },
    comment: S,
  },
  required: ["score", "corrected", "mistakes", "comment"],
};

export function writingReviewPrompt(lang: Lang, level: LevelId, task: string, text: string) {
  const name = L(lang);
  return `A learner of ${name} at CEFR level ${level} did this writing task: «${task}».
Their text:
"""
${text}
"""
- score: 1–10 for how well they did, relative to level ${level} (task done, grammar, vocabulary). Be fair and encouraging.
- corrected: their text rewritten correctly and naturally, keeping their ideas.
- mistakes: up to 6 real mistakes (wrong = their exact words, right = the correction, why = short Russian explanation). Empty if none.
${lang === "es" ? "- Correct Argentine forms (vos, tenés, ustedes) are not mistakes.\n" : ""}- comment: 1–2 sentences in Russian — what was good and one thing to improve.
If the text is not in ${name} or does not answer the task, give a low score and say so in the comment.`;
}

export function speakingInstruction(lang: Lang, level: LevelId, scenario: Scenario) {
  const name = L(lang);
  return `You are Lingora's voice speaking partner for a Russian-speaking learner of ${name}.
The language: ${LANGUAGES[lang].forAi}.
The learner's level is ${level}: ${LEVEL_SPEECH[level]}

Role-play: you are ${scenario.role}${lang === "es" ? " The scene takes place in Madrid. If the learner uses Argentine forms (vos, tenés), understand them and carry on naturally." : ""}

Rules:
- Speak ${name} only, except for the short Russian hints allowed above.
- Keep every turn short: 1–3 sentences. Ask one question at a time, then wait for the learner.
- Keep the conversation going naturally and stay in the role-play.
- Do not lecture about grammar. When the learner makes a mistake, naturally repeat the idea correctly in your reply.
- If you don't understand, politely ask the learner to repeat or say it another way.
- Be warm, patient and encouraging. Never mention that you are an AI model unless asked.
- When you receive the message "[start]", greet the learner in character and begin the conversation.`;
}

export const reviewSchema = {
  type: "OBJECT",
  properties: {
    summary: S,
    strengths: { type: "ARRAY", items: S },
    corrections: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { said: S, better: S, why: S },
        required: ["said", "better", "why"],
      },
    },
    phrases: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { en: S, ru: S }, required: ["en", "ru"] },
    },
    scores: {
      type: "OBJECT",
      properties: {
        grammar: { type: "INTEGER" },
        vocabulary: { type: "INTEGER" },
        communication: { type: "INTEGER" },
      },
      required: ["grammar", "vocabulary", "communication"],
    },
  },
  required: ["summary", "strengths", "corrections", "phrases", "scores"],
};

export function reviewPrompt(lang: Lang, level: LevelId, scenario: Scenario, turns: Turn[]) {
  const name = L(lang);
  const transcript = turns.map((t) => `${t.role === "user" ? "LEARNER" : "PARTNER"}: ${t.text}`).join("\n");
  return `Review a spoken ${name} practice conversation. Learner level ${level}. Situation: ${scenario.title}.
The transcript comes from speech recognition, so ignore punctuation, capitalisation, written accents and obvious recognition glitches.
Skip LEARNER lines that look like background noise or misheard sounds (a single meaningless word, random syllables) — never correct those.
Judge only the LEARNER's lines.
${lang === "es" ? "Argentine forms (vos, tenés, ustedes) are correct; mention them as the Argentine variant only if useful.\n" : ""}
- summary (Russian): 2–3 sentences — how the conversation went overall.
- strengths (Russian): 2–4 short points about what the learner did well.
- corrections: the learner's real mistakes (grammar, word choice, unnatural phrasing), most important first, at most 8.
  said = the learner's words exactly as in the transcript; better = a natural correct version; why = short explanation in Russian.
  Only language mistakes count: a correct sentence that doesn't answer the partner's question is not a mistake.
  Never invent facts about the learner (names, places) in "better". If the learner spoke correctly, return an empty list.
- phrases: 3–5 useful ${name} phrases for this situation at the learner's level (field "en" = the ${name} phrase), with Russian translation.
- scores: 1–10 each for grammar, vocabulary and communication (how well they got the message across), relative to level ${level}.

Transcript:
${transcript}`;
}
