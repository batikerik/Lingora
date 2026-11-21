"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { callAi } from "@/lib/api";
import { useCourse } from "@/lib/course";
import { LANGUAGES } from "@/lib/languages";
import { LEVELS, getLevel, topicsForLevel, type LevelId } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { readingsForLevel, wordCount, type Reading } from "@/lib/reading";
import { ReadingView } from "./reading-view";
import { Card, LevelBadge, SkeletonLesson, btn } from "./ui";

const HISTORY_KEY = "lingora:ai-readings";

function loadHistory(): Reading[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]") as Reading[];
  } catch {
    return [];
  }
}

export function ReadingHub() {
  const router = useRouter();
  const params = useSearchParams();
  const level: LevelId = getLevel(params.get("level") ?? "")?.id ?? "A2";
  const progress = useProgress();
  const course = useCourse();
  const texts = readingsForLevel(level, course);

  const [topic, setTopic] = useState("");
  const [suggestion, setSuggestion] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<Reading | null>(null);
  const [history, setHistory] = useState<Reading[]>([]);

  useEffect(() => {
    // Generated texts live in this browser only; read them once on the client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory(loadHistory());
  }, []);

  function pickLevel(id: LevelId) {
    setCurrent(null);
    router.replace(`/reading?level=${id.toLowerCase()}`, { scroll: false });
  }

  // Steps through the level's vocabulary and skills topics, one per click.
  function suggest() {
    const topics = topicsForLevel(level, course).filter((t) => t.kind !== "grammar");
    if (!topics.length) return;
    const next = (suggestion + 1) % topics.length;
    setSuggestion(next);
    setTopic(topics[next].title);
  }

  async function generate() {
    setLoading(true);
    setError("");
    setCurrent(null);
    try {
      const res = await callAi<Reading>("/api/reading", { level, topic, lang: course });
      setCurrent(res.data);
      const next = [res.data, ...loadHistory()].slice(0, 12);
      setHistory(next);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Only the list of past texts is lost.
      }
      setTimeout(() => document.getElementById("ai-text")?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not write a text.");
    } finally {
      setLoading(false);
    }
  }

  const levelHistory = history.filter((h) => h.level === level && (h.lang ?? "en") === course);
  const shown = current && (current.lang ?? "en") === course ? current : null;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            onClick={() => pickLevel(l.id)}
            className={`rounded-xl border px-3 py-2 text-sm transition-all duration-200 active:scale-95 ${
              level === l.id ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface hover:bg-surface-2"
            }`}
          >
            <span className="font-semibold">{l.id}</span> <span className="text-muted">{l.name}</span>
          </button>
        ))}
      </div>

      {texts.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-semibold">Texts for {getLevel(level)?.name}</h2>
          <p className="mt-1 text-muted text-sm">Each text comes with 8 questions and explanations in Russian.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {texts.map((r, i) => {
              const p = progress[`reading:${r.id}`];
              return (
                <Link
                  key={r.id}
                  href={`/reading/${r.id}`}
                  style={{ "--i": i } as React.CSSProperties}
                  className="enter lift group rounded-2xl border border-line bg-surface p-5 hover:border-accent/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-semibold group-hover:text-accent transition-colors">{r.title}</div>
                    {p?.attempts ? (
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          p.bestScore >= 80 ? "bg-good-soft text-good" : "bg-warn-soft text-warn"
                        }`}
                      >
                        {p.bestScore}%
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs text-muted">{wordCount(r.text)} words</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted leading-relaxed">{r.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.focus.map((f) => (
                      <span key={f} className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-muted">
                        {f}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <Card className="relative overflow-hidden p-6 sm:p-8">
          <div aria-hidden className="blob -right-16 -top-16 size-56 bg-accent" style={{ opacity: 0.18 }} />
          <div className="relative">
            <div className="flex items-center gap-3">
              <LevelBadge level={level} />
              <h2 className="font-display text-2xl font-semibold">A new text, just for you</h2>
            </div>
            <p className="mt-2 text-muted max-w-xl">
              The AI writes an original {LANGUAGES[course].name} text at level {level} on any topic you like, with
              questions and explanations in Russian.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !loading && generate()}
                placeholder="Topic (optional): football, a trip to Japan, my first job…"
                className="flex-1 min-w-0 rounded-xl border border-line bg-surface px-4 py-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
              <button onClick={suggest} type="button" className={btn.secondary}>
                Suggest
              </button>
              <button onClick={generate} disabled={loading} className={btn.primary}>
                {loading ? "Writing…" : "Write a text"}
              </button>
            </div>
            {error && <p className="mt-3 text-sm text-bad">{error}</p>}
          </div>
        </Card>

        {levelHistory.length > 0 && !shown && !loading && (
          <div className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Your earlier texts</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {levelHistory.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setCurrent(h)}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent/50 hover:text-accent transition-colors"
                >
                  {h.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {loading && <SkeletonLesson label="Writing your text… This usually takes 10–20 seconds." />}

      {shown && (
        <section id="ai-text" className="scroll-mt-24">
          <ReadingView key={shown.id} reading={shown} track={false} />
        </section>
      )}
    </div>
  );
}
