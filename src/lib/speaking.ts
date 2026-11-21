import type { LevelId } from "@/lib/curriculum";

export type ScenarioId = "free" | "cafe" | "travel" | "small-talk" | "interview" | "doctor" | "hotel" | "shopping";

export type Scenario = {
  id: ScenarioId;
  title: string;
  description: string;
  /** What the AI plays, sent to the model. */
  role: string;
};

export const SCENARIOS: Scenario[] = [
  {
    id: "free",
    title: "Free conversation",
    description: "Chat about anything: your day, hobbies, plans.",
    role: "a friendly conversation partner. Ask about the learner's life, interests and opinions, and share a little about yourself too.",
  },
  {
    id: "cafe",
    title: "At a café",
    description: "Order drinks and food, ask about the menu.",
    role: "a barista in a cosy café. Greet the customer, take their order, suggest something, tell them the price.",
  },
  {
    id: "travel",
    title: "At the airport",
    description: "Check in, ask for directions, solve a problem.",
    role: "an airline check-in agent. Ask for the passport and destination, ask about luggage and seat preference, mention a small delay.",
  },
  {
    id: "small-talk",
    title: "Small talk",
    description: "Meet someone new at a party or event.",
    role: "a friendly stranger the learner just met at a party. Make small talk: names, where you are from, work, weekend plans.",
  },
  {
    id: "interview",
    title: "Job interview",
    description: "Answer common interview questions.",
    role: "a polite job interviewer. Ask typical interview questions one by one: tell me about yourself, strengths, experience, why this job.",
  },
  {
    id: "doctor",
    title: "At the doctor's",
    description: "Describe how you feel and understand advice.",
    role: "a calm family doctor. Ask what is wrong, ask follow-up questions about the symptoms, give simple advice.",
  },
  {
    id: "hotel",
    title: "Hotel check-in",
    description: "Book a room, ask about breakfast and Wi-Fi.",
    role: "a hotel receptionist. Check the guest in, confirm the booking and dates, explain breakfast time and Wi-Fi.",
  },
  {
    id: "shopping",
    title: "Clothes shopping",
    description: "Ask for sizes, colours and prices.",
    role: "a shop assistant in a clothes store. Offer help, ask about size and colour, suggest trying things on, talk about prices.",
  },
];

export const LEVEL_SPEECH: Record<LevelId, string> = {
  A0: "an absolute beginner. Use only the most basic words and very short sentences (3–6 words). Speak very slowly and clearly. Repeat key words. If the learner is completely stuck, you may give one very short hint in Russian, then continue in English.",
  A1: "a beginner. Use simple everyday words, present tenses and short sentences. Speak slowly and clearly. If the learner is stuck, offer two simple options to choose from. A very short Russian hint is allowed only if they are completely lost.",
  A2: "elementary. Use simple sentences, common past and future forms and everyday vocabulary. Speak a little slower than normal.",
  B1: "intermediate. Use natural everyday English at a moderate pace. Use some common phrasal verbs and idioms, but keep it clear.",
  B2: "upper-intermediate. Speak naturally at normal speed, with a wider range of vocabulary and structures.",
  C1: "advanced. Speak naturally and fluently, use idioms, nuance and complex structures, and push the learner to express ideas precisely.",
  C2: "proficient. Speak like an articulate native speaker, with rich vocabulary, humour and subtle nuance.",
};

export type Turn = { role: "user" | "ai"; text: string };

export const MAX_SESSION_SECONDS = 10 * 60;

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
