"use client";

import Link from "next/link";
import { useCourse } from "@/lib/course";
import { LEVELS, getTopic, topicsForLang, topicsForLevel } from "@/lib/curriculum";
import { LANGUAGES, type Lang } from "@/lib/languages";
import { isXpRow, topicStatus, useProgress } from "@/lib/progress";
import { getReading } from "@/lib/reading";
import { Card, LevelBadge, ProgressBar, btn } from "./ui";

/** Which course a progress row belongs to: a topic, or a reading text ("reading:<id>"). */
function langOf(id: string): Lang {
  if (id.startsWith("reading:")) return getReading(id.slice(8))?.lang ?? "en";
  return getTopic(id)?.lang ?? "en";
}

export function ProgressView() {
  const progress = useProgress();
  const course = useCourse();
  const entries = Object.entries(progress).filter(([id]) => !isXpRow(id) && langOf(id) === course);

  if (!entries.length) {
    return (
      <Card className="enter-fade p-8 text-center" key={course}>
        <p className="text-muted">
          No {LANGUAGES[course].name} progress yet. Open a topic, read the lesson and take your first test.
        </p>
        <Link href="/levels" className={`${btn.primary} mt-6`}>
          Choose your level
        </Link>
      </Card>
    );
  }

  const mastered = topicsForLang(course).filter((t) => topicStatus(progress[t.id]) === "mastered").length;
  const tests = entries.reduce((n, [, p]) => n + p.attempts, 0);
  const tested = entries.filter(([, p]) => p.attempts > 0);
  const average = tested.length ? Math.round(tested.reduce((n, [, p]) => n + p.lastScore, 0) / tested.length) : 0;

  const recent = entries
    .filter(([, p]) => p.lastAt)
    .sort(([, a], [, b]) => b.lastAt.localeCompare(a.lastAt))
    .slice(0, 6);

  const toReview = tested
    .filter(([, p]) => p.lastScore < 80)
    .sort(([, a], [, b]) => a.lastScore - b.lastScore)
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-3 gap-3">
        <Stat index={0} label="Topics mastered" value={`${mastered}`} />
        <Stat index={1} label="Tests taken" value={`${tests}`} />
        <Stat index={2} label="Average score" value={tested.length ? `${average}%` : "—"} />
      </div>

      <section>
        <h2 className="font-display text-xl font-semibold">By level</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {LEVELS.map((level) => {
            const topics = topicsForLevel(level.id, course);
            const done = topics.filter((t) => topicStatus(progress[t.id]) === "mastered").length;
            return (
              <Link
                key={level.id}
                href={`/levels/${level.id.toLowerCase()}`}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:border-accent/50"
              >
                <LevelBadge level={level.id} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{level.name}</span>
                    <span className="text-muted tabular-nums">
                      {done}/{topics.length}
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={(done / topics.length) * 100} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {toReview.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-semibold">Worth reviewing</h2>
          <div className="mt-3 space-y-2">
            {toReview.map(([id, p]) => {
              const topic = getTopic(id);
              if (!topic) return null;
              return (
                <Link
                  key={id}
                  href={`/topics/${id}`}
                  className="block rounded-xl border border-line bg-surface p-4 hover:border-accent/50"
                >
                  <div className="flex justify-between gap-3">
                    <span className="font-medium">
                      <span className="text-muted">{topic.level} · </span>
                      {topic.title}
                    </span>
                    <span className="text-warn text-sm tabular-nums">{p.lastScore}%</span>
                  </div>
                  {p.mistakes[0] && <p className="mt-1 text-sm text-muted truncate">{p.mistakes[0]}</p>}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-display text-xl font-semibold">Recent activity</h2>
        <div className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {recent.map(([id, p]) => {
            const topic = getTopic(id);
            if (!topic) return null;
            return (
              <Link key={id} href={`/topics/${id}`} className="flex justify-between gap-3 p-4 hover:bg-surface-2">
                <span>
                  <span className="text-muted">{topic.level} · </span>
                  {topic.title}
                </span>
                <span className="text-sm text-muted tabular-nums">
                  {p.attempts ? `Best ${p.bestScore}%` : "Lesson read"}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, index }: { label: string; value: string; index: number }) {
  return (
    <Card className="enter lift p-4 sm:p-5" style={{ "--i": index } as React.CSSProperties}>
      <div className="font-display text-2xl sm:text-3xl font-semibold">{value}</div>
      <div className="mt-1 text-xs sm:text-sm text-muted">{label}</div>
    </Card>
  );
}
