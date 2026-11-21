"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { callAi } from "@/lib/api";
import { topicsForLang, type LevelId } from "@/lib/curriculum";
import type { Lang } from "@/lib/languages";
import {
  XP,
  dueCards,
  getPractice,
  loadDeck,
  storePack,
  takeFromPack,
  type CardItem,
  type MiniReading,
  type PackItem,
  type PracticeType,
} from "@/lib/practice";
import { addXp, useProgress, useXp } from "@/lib/progress";
import { Icon } from "../icons";
import { Card, SkeletonLesson, btn } from "../ui";
import { CardExercise, ListenExercise, QuizExercise, SpeakExercise, WriteExercise } from "./exercises";

/** What an exercise reports when the learner has answered one item. */
export type Answer = {
  correct: boolean;
  xp: number;
  /** Shown in the feedback bar: the right answer, an explanation… */
  detail?: ReactNode;
  /** Move on straight away (cards). */
  auto?: boolean;
};

/** One item of a session; reading texts are split into their questions. */
export type SessionItem =
  | { kind: "card"; card: CardItem; fromDeck: boolean }
  | { kind: "pack"; item: PackItem }
  | { kind: "reading"; reading: MiniReading; question: number };

const TITLE: Record<PracticeType, string> = {
  cards: "Word cards",
  quiz: "Quick test",
  listening: "Listening",
  speaking: "Speak it",
  reading: "Mini reading",
  writing: "Write it",
};

export function PracticeSession({
  type,
  level,
  lang,
  onExit,
}: {
  type: PracticeType;
  level: LevelId;
  lang: Lang;
  onExit: () => void;
}) {
  const info = getPractice(type)!;
  const progress = useProgress();
  const [phase, setPhase] = useState<"loading" | "error" | "run" | "done">("loading");
  const [error, setError] = useState("");
  const [items, setItems] = useState<SessionItem[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [earned, setEarned] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [floatXp, setFloatXp] = useState<{ id: number; xp: number } | null>(null);
  const correctRef = useRef(0);
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Builds the items of a session; sets no state itself, so it can run from an effect.
  const build = useCallback(async (): Promise<SessionItem[]> => {
    {
      let session: SessionItem[] = [];
      if (type === "cards") {
        // Words that are due for review come first, then new words.
        const due = dueCards(lang, level).slice(0, 5);
        session = due.map((card) => ({ kind: "card", card, fromDeck: true }));
        const need = info.perSession - session.length;
        const deck = loadDeck(lang);
        const fresh = (await getItems(need, Object.keys(deck))) as CardItem[];
        session.push(
          ...fresh.filter((c) => !deck[c.word]).map((card) => ({ kind: "card" as const, card, fromDeck: false })),
        );
      } else if (type === "reading") {
        const [reading] = (await getItems(1)) as MiniReading[];
        session = reading.questions.map((_, question) => ({ kind: "reading", reading, question }));
      } else {
        session = (await getItems(info.perSession)).map((item) => ({ kind: "pack", item }));
      }
      if (!session.length) throw new Error("No exercises came back. Please try again.");
      return session;
    }

    // Serves items from the cached pack, asking the AI for a new pack only when it runs out.
    async function getItems(count: number, exclude: string[] = []): Promise<PackItem[]> {
      if (count <= 0) return [];
      const cached = takeFromPack(lang, level, type, count);
      if (cached) return cached;
      const focus = Object.entries(progressRef.current)
        .filter(([id]) => topicsForLang(lang).some((t) => t.id === id))
        .flatMap(([, p]) => p.mistakes)
        .slice(0, 5);
      const res = await callAi<{ items: PackItem[] }>("/api/practice", { type, level, lang, exclude, focus });
      storePack(lang, level, type, res.data.items, count);
      return res.data.items.slice(0, count);
    }
  }, [type, level, lang, info.perSession]);

  const prepare = useCallback(
    () =>
      build().then(
        (session) => {
          setItems(session);
          setPhase("run");
        },
        (e) => {
          setError(e instanceof Error ? e.message : "Could not prepare the exercises.");
          setPhase("error");
        },
      ),
    [build],
  );

  useEffect(() => {
    prepare();
  }, [prepare]);

  function load() {
    setPhase("loading");
    setError("");
    setIndex(0);
    setAnswer(null);
    setEarned(0);
    setCorrect(0);
    correctRef.current = 0;
    prepare();
  }

  function onAnswer(a: Answer) {
    if (a.correct) {
      correctRef.current += 1;
      setCorrect(correctRef.current);
    }
    if (a.xp > 0) {
      setEarned((e) => e + a.xp);
      addXp(lang, a.xp);
      setFloatXp({ id: Date.now(), xp: a.xp });
    }
    if (a.auto) next();
    else setAnswer(a);
  }

  function next() {
    setAnswer(null);
    if (index + 1 >= items.length) {
      finish();
    } else {
      setIndex((i) => i + 1);
    }
  }

  function finish() {
    // A small bonus for a session with no mistakes (not for cards or writing, which have no right/wrong list).
    if (type !== "cards" && type !== "writing" && correctRef.current === items.length) {
      setEarned((e) => e + XP.perfectBonus);
      addXp(lang, XP.perfectBonus);
    }
    setPhase("done");
  }

  if (phase === "loading") {
    return (
      <Shell title={TITLE[type]} pct={0} xp={0} onExit={onExit}>
        <SkeletonLesson label="Preparing your exercises… The first time can take up to 20 seconds." />
      </Shell>
    );
  }

  if (phase === "error") {
    return (
      <Shell title={TITLE[type]} pct={0} xp={0} onExit={onExit}>
        <Card className="p-6">
          <p className="text-bad">{error}</p>
          <div className="mt-4 flex gap-3">
            <button onClick={load} className={btn.primary}>
              Try again
            </button>
            <button onClick={onExit} className={btn.secondary}>
              Back
            </button>
          </div>
        </Card>
      </Shell>
    );
  }

  if (phase === "done") {
    return (
      <Shell title={TITLE[type]} pct={100} xp={earned} onExit={onExit}>
        <Finish earned={earned} correct={correct} total={items.length} type={type} lang={lang} onAgain={load} onExit={onExit} />
      </Shell>
    );
  }

  const item = items[index];
  const pct = Math.round(((index + (answer ? 1 : 0)) / items.length) * 100);

  return (
    <Shell title={TITLE[type]} pct={pct} xp={earned} onExit={onExit} floatXp={floatXp}>
      <div key={index} className="enter-fade pb-40">
        {item.kind === "card" && <CardExercise card={item.card} fromDeck={item.fromDeck} level={level} lang={lang} onAnswer={onAnswer} />}
        {item.kind === "reading" && (
          <ReadingQuestion reading={item.reading} question={item.question} answered={!!answer} onAnswer={onAnswer} />
        )}
        {item.kind === "pack" && type === "quiz" && <QuizExercise item={item.item as never} answered={!!answer} onAnswer={onAnswer} />}
        {item.kind === "pack" && type === "listening" && (
          <ListenExercise
            item={item.item as never}
            index={index}
            pool={items.map((i) => (i.kind === "pack" ? (i.item as { ru: string }).ru : ""))}
            lang={lang}
            answered={!!answer}
            onAnswer={onAnswer}
          />
        )}
        {item.kind === "pack" && type === "speaking" && <SpeakExercise item={item.item as never} lang={lang} answered={!!answer} onAnswer={onAnswer} />}
        {item.kind === "pack" && type === "writing" && <WriteExercise item={item.item as never} level={level} lang={lang} onAnswer={onAnswer} />}
      </div>

      {answer && <FeedbackBar answer={answer} onNext={next} last={index + 1 >= items.length} />}
    </Shell>
  );
}

function ReadingQuestion({
  reading,
  question,
  answered,
  onAnswer,
}: {
  reading: MiniReading;
  question: number;
  answered: boolean;
  onAnswer: (a: Answer) => void;
}) {
  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold">{reading.title}</h2>
        <div className="mt-3 space-y-3 leading-relaxed">
          {reading.text.split(/\n\s*\n/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </Card>
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">
        Question {question + 1} of {reading.questions.length}
      </div>
      <QuizExercise item={reading.questions[question]} answered={answered} onAnswer={onAnswer} xp={XP.readingQuestion} />
    </div>
  );
}

function Shell({
  title,
  pct,
  xp,
  onExit,
  floatXp,
  children,
}: {
  title: string;
  pct: number;
  xp: number;
  onExit: () => void;
  floatXp?: { id: number; xp: number } | null;
  children: ReactNode;
}) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={onExit} aria-label="Close" className="grid place-items-center size-9 rounded-lg text-muted hover:text-ink hover:bg-surface-2 transition-colors">
          <Icon.close className="size-5" />
        </button>
        <div className="flex-1 h-3 rounded-full bg-surface-2 overflow-hidden" role="progressbar" aria-valuenow={pct}>
          <div className="h-full rounded-full bg-gradient-to-r from-good to-[oklch(0.75_0.15_150)] transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="relative flex items-center gap-1 text-sm font-semibold text-warn tabular-nums min-w-14 justify-end">
          <Icon.star className="size-4" /> {xp}
          {floatXp && (
            <span key={floatXp.id} className="xp-float absolute -top-4 right-0 text-xs font-bold text-good">
              +{floatXp.xp}
            </span>
          )}
        </div>
      </div>
      <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">{title}</div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function FeedbackBar({ answer, onNext, last }: { answer: Answer; onNext: () => void; last: boolean }) {
  // Enter continues, as in most learning apps.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Enter" && onNext();
    const timer = setTimeout(() => window.addEventListener("keydown", onKey), 150);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onNext]);

  return (
    <div
      className={`slide-up fixed inset-x-0 bottom-16 md:bottom-0 z-40 border-t ${
        answer.correct ? "border-good/30 bg-good-soft" : "border-bad/30 bg-bad-soft"
      }`}
    >
      <div className="max-w-2xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className={`font-display text-xl font-semibold ${answer.correct ? "text-good" : "text-bad"}`}>
            {answer.correct ? "Correct!" : "Not quite"}
            {answer.xp > 0 && <span className="ml-2 text-sm text-warn">+{answer.xp} XP</span>}
          </div>
          {answer.detail && <div className="mt-1 text-sm leading-relaxed">{answer.detail}</div>}
        </div>
        <button
          onClick={onNext}
          autoFocus
          className={`${btn.primary} ${answer.correct ? "!bg-good" : "!bg-bad"} !text-white sm:min-w-36`}
        >
          {last ? "Finish" : "Continue"}
        </button>
      </div>
    </div>
  );
}

const CONFETTI_COLOURS = ["var(--accent)", "var(--good)", "var(--warn)", "oklch(0.72 0.15 330)", "oklch(0.75 0.13 200)"];

function Finish({
  earned,
  correct,
  total,
  type,
  lang,
  onAgain,
  onExit,
}: {
  earned: number;
  correct: number;
  total: number;
  type: PracticeType;
  lang: Lang;
  onAgain: () => void;
  onExit: () => void;
}) {
  const stats = useXp(lang);
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-10 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className="confetti"
            style={{
              left: `${(i * 37) % 100}%`,
              background: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
              animationDelay: `${(i % 7) * 0.12}s`,
              transform: `rotate(${i * 23}deg)`,
            }}
          />
        ))}
      </div>
      <div className="relative">
        <div className="pop mx-auto grid place-items-center size-20 rounded-full bg-warn-soft text-warn">
          <Icon.star className="size-10" />
        </div>
        <h2 className="mt-4 font-display text-3xl font-semibold">Session complete!</h2>
        <div className="mt-6 grid grid-cols-3 gap-3 max-w-md mx-auto">
          <Stat label="XP earned" value={`+${earned}`} tone="text-warn" />
          <Stat label={type === "cards" ? "Known" : "Accuracy"} value={type === "cards" ? `${correct}/${total}` : `${accuracy}%`} tone="text-good" />
          <Stat label="Streak" value={`${stats.streak} ${stats.streak === 1 ? "day" : "days"}`} tone="text-accent" />
        </div>
        <p className="mt-5 text-sm text-muted">Today: {stats.today} XP</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={onAgain} className={btn.primary}>
            Practise again
          </button>
          <button onClick={onExit} className={btn.secondary}>
            Other exercises
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="pop rounded-2xl bg-surface-2 p-3">
      <div className={`font-display text-2xl font-semibold ${tone}`}>{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}
