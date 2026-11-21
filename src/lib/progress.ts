"use client";

import { useSyncExternalStore } from "react";
import { ensureSession, getSupabase } from "@/lib/supabase/client";
import { REQUIRE_SIGN_IN } from "@/lib/supabase/config";
import type { Lesson } from "@/lib/types";

// Progress is stored in Supabase when accounts are on, otherwise in localStorage.
// Components only use the functions below, so they don't care which one is active.

export type TopicProgress = {
  bestScore: number;
  lastScore: number;
  attempts: number;
  lessonViewed: boolean;
  lastAt: string;
  /** Short descriptions of recent mistakes, newest first. */
  mistakes: string[];
};

export type ProgressMap = Record<string, TopicProgress>;

export type TestDetails = { questions: unknown; answers: unknown; results: unknown };

const LOCAL_KEY = "lingora:progress";
const LESSON_KEY = (id: string) => `lingora:lesson:${id}`;
export const MASTERED = 80;

type Row = {
  topic_id: string;
  best_score: number;
  last_score: number;
  attempts: number;
  lesson_viewed: boolean;
  mistakes: string[];
  last_at: string;
};

const toProgress = (r: Row): TopicProgress => ({
  bestScore: r.best_score,
  lastScore: r.last_score,
  attempts: r.attempts,
  lessonViewed: r.lesson_viewed,
  mistakes: r.mistakes,
  lastAt: r.last_at,
});

const toRow = (userId: string, topicId: string, p: TopicProgress) => ({
  user_id: userId,
  topic_id: topicId,
  best_score: p.bestScore,
  last_score: p.lastScore,
  attempts: p.attempts,
  lesson_viewed: p.lessonViewed,
  mistakes: p.mistakes,
  last_at: p.lastAt || new Date().toISOString(),
});

const EMPTY: ProgressMap = {};
const listeners = new Set<() => void>();
let cache: ProgressMap = EMPTY;
let userId: string | null = null;
let started = false;
// Resolves once the current person's progress is loaded, so writes never overwrite unseen rows.
let markReady: () => void = () => {};
const ready = new Promise<void>((resolve) => (markReady = resolve));

function emit(next: ProgressMap) {
  cache = next;
  listeners.forEach((l) => l());
}

function readLocal(): ProgressMap {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}") as ProgressMap;
  } catch {
    return {};
  }
}

function writeLocal(map: ProgressMap) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
  } catch {
    // Storage unavailable: progress stays in memory for this visit.
  }
}

async function loadFromDb(id: string) {
  const supabase = getSupabase()!;
  const { data, error } = await supabase.from("topic_progress").select("*");
  if (error) {
    console.error("Could not load progress", error);
    markReady();
    return;
  }
  const map: ProgressMap = Object.fromEntries((data as Row[]).map((r) => [r.topic_id, toProgress(r)]));

  // One-time move of progress made in this browser before accounts existed.
  const local = readLocal();
  const toUpload = Object.entries(local).filter(([topicId]) => !map[topicId]);
  if (toUpload.length) {
    const { error: upErr } = await supabase.from("topic_progress").upsert(toUpload.map(([t, p]) => toRow(id, t, p)));
    if (!upErr) {
      toUpload.forEach(([t, p]) => (map[t] = p));
      localStorage.removeItem(LOCAL_KEY);
    }
  } else if (Object.keys(local).length) {
    localStorage.removeItem(LOCAL_KEY);
  }
  emit(map);
  markReady();
}

function start() {
  if (started) return;
  started = true;
  const supabase = getSupabase();
  if (!supabase) {
    emit(readLocal());
    markReady();
    window.addEventListener("storage", (e) => e.key === LOCAL_KEY && emit(readLocal()));
    return;
  }
  supabase.auth.onAuthStateChange((_event, session) => {
    const id = session?.user.id ?? null;
    if (id === userId) return;
    userId = id;
    // Supabase holds an auth lock while this callback runs; querying inside it deadlocks, so load on the next tick.
    if (id) setTimeout(() => loadFromDb(id), 0);
    else emit(EMPTY);
  });
  // Invite-only mode with nobody signed in: there is nothing to load.
  supabase.auth.getSession().then(({ data }) => !data.session && REQUIRE_SIGN_IN && markReady());
  ensureSession().catch((e) => {
    console.error(e);
    markReady();
  });
}

/** Starts the store (pages without progress widgets never subscribe) and waits for it to load. */
async function loaded() {
  start();
  await ready;
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribe, () => cache, () => EMPTY);
}

function blank(): TopicProgress {
  return { bestScore: 0, lastScore: 0, attempts: 0, lessonViewed: false, lastAt: "", mistakes: [] };
}

function save(topicId: string, p: TopicProgress) {
  const next = { ...cache, [topicId]: p };
  emit(next);
  const supabase = getSupabase();
  if (!supabase) {
    writeLocal(next);
    return;
  }
  if (!userId) return;
  supabase
    .from("topic_progress")
    .upsert(toRow(userId, topicId, p))
    .then(({ error }) => error && console.error("Could not save progress", error));
}

export async function markLessonViewed(topicId: string) {
  await loaded();
  const p = cache[topicId] ?? blank();
  if (p.lessonViewed) return;
  save(topicId, { ...p, lessonViewed: true, lastAt: new Date().toISOString() });
}

export async function recordTest(topicId: string, score: number, mistakes: string[], details?: TestDetails) {
  await loaded();
  const p = cache[topicId] ?? blank();
  save(topicId, {
    ...p,
    bestScore: Math.max(p.bestScore, score),
    lastScore: score,
    attempts: p.attempts + 1,
    lastAt: new Date().toISOString(),
    mistakes: [...mistakes, ...p.mistakes].slice(0, 10),
  });
  const supabase = getSupabase();
  if (supabase && userId && details) {
    supabase
      .from("test_attempts")
      .insert({ user_id: userId, topic_id: topicId, score, ...details })
      .then(({ error }) => error && console.error("Could not save the test", error));
  }
}

// ---------- XP, daily goal and streak ----------
// Each day's XP is one progress row with the id "xp:<lang>:<yyyy-mm-dd>"; the XP total lives in `attempts`.
// Reusing the progress table means XP syncs across devices with no extra database setup.

const XP_PREFIX = "xp:";

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isXpRow(id: string) {
  return id.startsWith(XP_PREFIX);
}

export async function addXp(lang: string, amount: number) {
  if (amount <= 0) return;
  await loaded();
  const id = `${XP_PREFIX}${lang}:${todayKey()}`;
  const p = cache[id] ?? blank();
  save(id, { ...p, attempts: p.attempts + Math.round(amount), lastAt: new Date().toISOString() });
}

export type XpStats = { today: number; total: number; streak: number; week: { day: string; xp: number }[] };

export function xpStats(progress: ProgressMap, lang: string): XpStats {
  const prefix = `${XP_PREFIX}${lang}:`;
  const byDay = new Map<string, number>();
  for (const [id, p] of Object.entries(progress)) {
    if (id.startsWith(prefix) && p.attempts > 0) byDay.set(id.slice(prefix.length), p.attempts);
  }
  const total = [...byDay.values()].reduce((a, b) => a + b, 0);
  const day = new Date();
  const today = byDay.get(todayKey(day)) ?? 0;

  // The streak stays alive until the end of today, so count back from yesterday if today has no XP yet.
  if (!today) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (byDay.get(todayKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { day: todayKey(d), xp: byDay.get(todayKey(d)) ?? 0 };
  });
  return { today, total, streak, week };
}

const NO_XP: XpStats = { today: 0, total: 0, streak: 0, week: Array.from({ length: 7 }, (_, i) => ({ day: `d${i}`, xp: 0 })) };
const noop = () => () => {};

export function useXp(lang: string): XpStats {
  const progress = useProgress();
  // Dates depend on the visitor's clock, so stats are only computed in the browser, never while prerendering.
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  return inBrowser ? xpStats(progress, lang) : NO_XP;
}

export type SpeakingSessionRecord = {
  level: string;
  scenario: string;
  durationSec: number;
  turns: unknown;
  review: unknown;
};

/** Saves a finished voice conversation with its review. Only kept when accounts are on. */
export async function saveSpeakingSession(s: SpeakingSessionRecord) {
  const supabase = getSupabase();
  if (!supabase) return;
  // Pages without progress widgets never start the progress store, so ask Supabase directly.
  await ensureSession().catch(() => {});
  const id = userId ?? (await supabase.auth.getSession()).data.session?.user.id;
  if (!id) return;
  const { error } = await supabase.from("speaking_sessions").insert({
    user_id: id,
    level: s.level,
    scenario: s.scenario,
    duration_sec: s.durationSec,
    turns: s.turns,
    review: s.review,
  });
  if (error) console.error("Could not save the conversation", error);
}

export function topicStatus(p?: TopicProgress): "new" | "started" | "mastered" {
  if (!p || (!p.lessonViewed && p.attempts === 0)) return "new";
  return p.bestScore >= MASTERED ? "mastered" : "started";
}

// Lessons are generated content, not progress, so they stay cached in the browser.

export function loadLesson(topicId: string): Lesson | null {
  try {
    const raw = localStorage.getItem(LESSON_KEY(topicId));
    return raw ? (JSON.parse(raw) as Lesson) : null;
  } catch {
    return null;
  }
}

export function saveLesson(topicId: string, lesson: Lesson) {
  try {
    localStorage.setItem(LESSON_KEY(topicId), JSON.stringify(lesson));
  } catch {
    // Not cached; it will be generated again next time.
  }
}
