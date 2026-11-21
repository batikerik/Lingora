import type { LevelId } from "@/lib/curriculum";
import type { Lang } from "@/lib/languages";

export type PracticeType = "cards" | "quiz" | "listening" | "speaking" | "reading" | "writing";

export type CardItem = { word: string; ru: string; example: string; exampleRu: string };
export type QuizItem = { prompt: string; options: string[]; answer: string; explain: string };
export type PhraseItem = { text: string; ru: string };
export type MiniReading = { title: string; text: string; questions: QuizItem[] };
export type WritingTask = { task: string; example: string; minWords: number };

export type PackItem = CardItem | QuizItem | PhraseItem | MiniReading | WritingTask;

export type WritingReview = {
  score: number;
  corrected: string;
  mistakes: { wrong: string; right: string; why: string }[];
  comment: string;
};

export type PracticeInfo = {
  id: PracticeType;
  title: string;
  description: string;
  /** Items in one session. */
  perSession: number;
  /** Items asked from the AI at once, so most sessions need no new request. */
  perPack: number;
  xp: string;
  minutes: number;
};

export const PRACTICE: PracticeInfo[] = [
  { id: "cards", title: "Word cards", description: "Flip cards with new words. The ones you miss come back.", perSession: 10, perPack: 20, xp: "up to 20 XP", minutes: 3 },
  { id: "quiz", title: "Quick test", description: "Six fast questions on grammar and words.", perSession: 6, perPack: 12, xp: "up to 18 XP", minutes: 2 },
  { id: "listening", title: "Listening", description: "Hear a phrase, then type it or pick what it means.", perSession: 6, perPack: 12, xp: "up to 24 XP", minutes: 3 },
  { id: "speaking", title: "Speak it", description: "Say phrases out loud and check your pronunciation.", perSession: 5, perPack: 10, xp: "up to 25 XP", minutes: 3 },
  { id: "reading", title: "Mini reading", description: "A very short text with three questions.", perSession: 1, perPack: 2, xp: "up to 12 XP", minutes: 3 },
  { id: "writing", title: "Write it", description: "Write a few sentences; the AI corrects them in Russian.", perSession: 1, perPack: 4, xp: "up to 30 XP", minutes: 4 },
];

export const getPractice = (id: string) => PRACTICE.find((p) => p.id === id);

export const XP = { cardKnown: 2, cardReview: 1, quiz: 3, listening: 4, speaking: 5, readingQuestion: 4, writingPerPoint: 3, perfectBonus: 5 };

// ---------- Text comparison ----------

/** Lowercase, no punctuation, no accents: for forgiving comparison of typed or spoken answers. */
export function looseWords(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Share of the target's words that appear in the attempt, in order-insensitive fashion (0..1). */
export function similarity(target: string, attempt: string) {
  const want = looseWords(target);
  const got = looseWords(attempt);
  if (!want.length) return 0;
  const pool = [...got];
  let hit = 0;
  for (const w of want) {
    const i = pool.indexOf(w);
    if (i >= 0) {
      hit++;
      pool.splice(i, 1);
    }
  }
  return hit / Math.max(want.length, got.length);
}

/** Which target words were missed, for highlighting. */
export function missedWords(target: string, attempt: string) {
  const got = new Set(looseWords(attempt));
  return target.split(/\s+/).map((w) => ({ word: w, missed: !got.has(looseWords(w)[0] ?? "") }));
}

// ---------- Browser storage: packs and the word deck ----------
// Generated exercises are cached per course, level and type so the free AI quota lasts longer.

type StoredPack = { items: PackItem[]; used: number };

const packKey = (lang: Lang, level: LevelId, type: PracticeType) => `lingora:pack:${lang}:${level}:${type}`;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not cached; a new pack will be requested next time.
  }
}

/** Takes the next `count` unused items from the cached pack, or null if there are not enough. */
export function takeFromPack(lang: Lang, level: LevelId, type: PracticeType, count: number): PackItem[] | null {
  const pack = readJson<StoredPack | null>(packKey(lang, level, type), null);
  if (!pack || pack.items.length - pack.used < count) return null;
  const items = pack.items.slice(pack.used, pack.used + count);
  writeJson(packKey(lang, level, type), { ...pack, used: pack.used + count });
  return items;
}

export function storePack(lang: Lang, level: LevelId, type: PracticeType, items: PackItem[], used: number) {
  writeJson(packKey(lang, level, type), { items, used });
}

export type DeckCard = CardItem & { level: LevelId; box: number; due: number };

const deckKey = (lang: Lang) => `lingora:deck:${lang}`;
// Days until a card is shown again after each correct answer (Leitner boxes).
const BOX_DAYS = [0, 1, 3, 7, 14, 30];

export function loadDeck(lang: Lang): Record<string, DeckCard> {
  return readJson(deckKey(lang), {});
}

export function saveDeck(lang: Lang, deck: Record<string, DeckCard>) {
  writeJson(deckKey(lang), deck);
}

export function dueCards(lang: Lang, level: LevelId, now = Date.now()) {
  return Object.values(loadDeck(lang))
    .filter((c) => c.level === level && c.due <= now)
    .sort((a, b) => a.due - b.due);
}

/** Moves a card up a box when known, back to the start when not. */
export function gradeCard(card: DeckCard, known: boolean, now = Date.now()): DeckCard {
  const box = known ? Math.min(card.box + 1, BOX_DAYS.length - 1) : 0;
  return { ...card, box, due: now + BOX_DAYS[box] * 86_400_000 };
}
