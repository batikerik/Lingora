"use client";

import { useEffect, useState } from "react";
import { useCourse } from "@/lib/course";
import { LEVELS, type LevelId } from "@/lib/curriculum";
import { LANGUAGES } from "@/lib/languages";
import { PRACTICE, type PracticeType } from "@/lib/practice";
import { useXp } from "@/lib/progress";
import { Icon } from "../icons";
import { Card } from "../ui";
import { PracticeSession } from "./practice-session";

const GOALS = [20, 50, 100];
const PREFS_KEY = "lingora:practice";

function loadPrefs(): { level: LevelId; goal: number } {
  try {
    return { level: "A1", goal: 50, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { level: "A1", goal: 50 };
  }
}

export function PracticeHome() {
  const course = useCourse();
  const stats = useXp(course);
  const [level, setLevel] = useState<LevelId>("A1");
  const [goal, setGoal] = useState(50);
  const [active, setActive] = useState<PracticeType | null>(null);

  useEffect(() => {
    const p = loadPrefs();
    // Restores the learner's choices once on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLevel(p.level);
    setGoal(p.goal);
  }, []);

  function save(next: { level?: LevelId; goal?: number }) {
    const merged = { level, goal, ...next };
    setLevel(merged.level);
    setGoal(merged.goal);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(merged));
    } catch {
      // Preferences only.
    }
  }

  if (active) {
    return <PracticeSession key={`${active}-${course}-${level}`} type={active} level={level} lang={course} onExit={() => setActive(null)} />;
  }

  const pct = Math.min(100, Math.round((stats.today / goal) * 100));
  const weekMax = Math.max(goal, ...stats.week.map((d) => d.xp));

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="enter p-5 flex items-center gap-4">
          <GoalRing pct={pct} />
          <div>
            <div className="text-sm text-muted">Today</div>
            <div className="font-display text-2xl font-semibold tabular-nums">
              {stats.today} <span className="text-base text-muted">/ {goal} XP</span>
            </div>
            <div className="text-xs text-muted">{pct >= 100 ? "Daily goal reached!" : "Daily goal"}</div>
          </div>
        </Card>
        <Card className="enter p-5 flex items-center gap-4" style={{ "--i": 1 } as React.CSSProperties}>
          <span
            className={`grid place-items-center size-14 rounded-2xl ${stats.streak ? "bg-warn-soft text-warn" : "bg-surface-2 text-muted"}`}
          >
            <Icon.flame className={`size-8 ${stats.streak && stats.today ? "animate-pulse" : ""}`} />
          </span>
          <div>
            <div className="text-sm text-muted">Streak</div>
            <div className="font-display text-2xl font-semibold tabular-nums">
              {stats.streak} {stats.streak === 1 ? "day" : "days"}
            </div>
            <div className="text-xs text-muted">{stats.today ? "Keep it up tomorrow" : "Practise today to keep it"}</div>
          </div>
        </Card>
        <Card className="enter p-5" style={{ "--i": 2 } as React.CSSProperties}>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">This week</span>
            <span className="font-semibold tabular-nums">{stats.total} XP total</span>
          </div>
          <div className="mt-3 flex items-end gap-1.5 h-12">
            {stats.week.map((d, i) => (
              <div key={d.day} className="flex-1 h-full flex flex-col justify-end">
                <div
                  className={`grow-y w-full rounded-md ${d.xp >= goal ? "bg-good" : d.xp ? "bg-accent" : "bg-surface-2"}`}
                  style={{ height: `${Math.max(8, (d.xp / weekMax) * 100)}%`, animationDelay: `${i * 60}ms` }}
                  title={`${d.day}: ${d.xp} XP`}
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Level</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                onClick={() => save({ level: l.id })}
                className={`rounded-lg border px-2.5 py-1.5 text-sm font-semibold transition-all active:scale-95 ${
                  level === l.id ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface hover:bg-surface-2"
                }`}
              >
                {l.id}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Daily goal</div>
          <div className="mt-2 inline-flex rounded-lg bg-surface-2 p-0.5">
            {GOALS.map((g) => (
              <button
                key={g}
                onClick={() => save({ goal: g })}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  goal === g ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {g} XP
              </button>
            ))}
          </div>
        </div>
      </div>

      <section>
        <h2 className="font-display text-2xl font-semibold">
          Practise your {LANGUAGES[course].name}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRACTICE.map((p, i) => {
            const Glyph = Icon[p.id];
            return (
              <button
                key={p.id}
                onClick={() => setActive(p.id)}
                style={{ "--i": i } as React.CSSProperties}
                className="enter lift group text-left rounded-2xl border border-line bg-surface p-5 hover:border-accent/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid place-items-center size-12 rounded-xl bg-accent-soft text-accent transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <Glyph className="size-6" />
                  </span>
                  <span className="text-xs text-muted">{p.minutes} min</span>
                </div>
                <div className="mt-4 font-semibold group-hover:text-accent transition-colors">{p.title}</div>
                <p className="mt-1 text-sm text-muted leading-relaxed">{p.description}</p>
                <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-semibold text-warn">
                  <Icon.star className="size-3.5" /> {p.xp}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function GoalRing({ pct }: { pct: number }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 56 56" className="size-14 -rotate-90 shrink-0" aria-hidden>
      <circle cx="28" cy="28" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="6" />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke={pct >= 100 ? "var(--good)" : "var(--accent)"}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (c * pct) / 100}
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
    </svg>
  );
}
