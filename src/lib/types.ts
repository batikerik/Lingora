export type Example = { en: string; ru: string };

export type Lesson = {
  intro: string;
  sections: { heading: string; explanation: string; examples: Example[] }[];
  mistakes: { wrong: string; right: string; why: string }[];
  /** Spanish only: how Spain and Argentina differ on this topic. */
  regional?: { spain: string; argentina: string; note: string }[];
  summary: string;
};

export type QuestionType = "choice" | "fill" | "translate" | "fix";

export type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  answer: string;
};

export type Test = { questions: Question[] };

export type QuestionResult = {
  id: string;
  correct: boolean;
  correctAnswer: string;
  /** The exact wrong fragment of the learner's answer, empty if correct. */
  mistake: string;
  /** Explanation in Russian. */
  explanation: string;
};

export type CheckResult = {
  results: QuestionResult[];
  feedback: string;
};

export type SpeakingReview = {
  summary: string;
  strengths: string[];
  corrections: { said: string; better: string; why: string }[];
  phrases: Example[];
  scores: { grammar: number; vocabulary: number; communication: number };
};

/** Every AI endpoint wraps its payload so the UI can show demo mode. */
export type AiResponse<T> = { data: T; demo: boolean } | { error: string };
