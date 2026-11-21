"use client";

import { useCallback, useEffect, useState } from "react";
import { callAi } from "@/lib/api";
import type { Topic } from "@/lib/curriculum";
import { loadLesson, markLessonViewed, saveLesson } from "@/lib/progress";
import type { Lesson } from "@/lib/types";
import { Reveal } from "./reveal";
import { Card, DemoNotice, RichText, SkeletonLesson, btn } from "./ui";

async function fetchLesson(topicId: string, fresh: boolean) {
  const cached = fresh ? null : loadLesson(topicId);
  if (cached) return { data: cached, demo: false };
  const res = await callAi<Lesson>("/api/lesson", { topicId });
  // Demo lessons are not cached, so the real one appears as soon as the key is added.
  if (!res.demo) saveLesson(topicId, res.data);
  return res;
}

export function LessonPanel({ topic, onPractice }: { topic: Topic; onPractice: () => void }) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    (fresh: boolean) =>
      fetchLesson(topic.id, fresh).then(
        (res) => {
          setLesson(res.data);
          setDemo(res.demo);
          setError("");
          setLoading(false);
          markLessonViewed(topic.id);
        },
        (e) => {
          setError(e instanceof Error ? e.message : "Something went wrong.");
          setLoading(false);
        },
      ),
    [topic.id],
  );

  useEffect(() => {
    load(false);
  }, [load]);

  const regenerate = () => {
    setLoading(true);
    load(true);
  };

  if (loading) return <SkeletonLesson label="Preparing your lesson… This usually takes 10–20 seconds." />;

  if (error || !lesson) {
    return (
      <Card className="p-6">
        <p className="text-bad">{error || "Could not load the lesson."}</p>
        <button onClick={regenerate} className={`${btn.secondary} mt-4`}>
          Try again
        </button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {demo && <DemoNotice />}

      <div className="enter">
        <RichText text={lesson.intro} className="text-lg" />
      </div>

      {lesson.sections.map((section, i) => (
        <Reveal key={i}>
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold">{section.heading}</h2>
            <RichText text={section.explanation} className="mt-3" />
            {section.examples.length > 0 && (
              <ul className="mt-4 space-y-2">
                {section.examples.map((ex, j) => (
                  <li
                    key={j}
                    className="rounded-xl bg-surface-2 px-4 py-3 border-l-2 border-transparent transition-all duration-200 hover:border-accent hover:translate-x-1"
                  >
                    <div className="font-medium">{ex.en}</div>
                    <div className="text-sm text-muted">{ex.ru}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Reveal>
      ))}

      {lesson.mistakes.length > 0 && (
        <section>
          <Reveal>
            <h2 className="font-display text-xl font-semibold">Common mistakes</h2>
          </Reveal>
          <div className="mt-3 space-y-2">
            {lesson.mistakes.map((m, i) => (
              <Reveal key={i} index={i}>
              <Card className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                  <span className="text-bad line-through decoration-bad/60">{m.wrong}</span>
                  <span className="hidden sm:inline text-muted">→</span>
                  <span className="text-good font-medium">{m.right}</span>
                </div>
                <RichText text={m.why} className="mt-2 text-sm text-muted" />
              </Card>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {lesson.regional && lesson.regional.length > 0 && (
        <Reveal>
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold">Spain vs Argentina</h2>
            <p className="mt-1 text-sm text-muted">Как то же самое говорят в Испании и в Аргентине.</p>
            <div className="mt-4 space-y-3">
              {lesson.regional.map((r, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl bg-surface-2 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted">Spain</div>
                    <div className="mt-1 font-medium">{r.spain}</div>
                  </div>
                  <div className="rounded-xl bg-accent-soft px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-accent">Argentina</div>
                    <div className="mt-1 font-medium">{r.argentina}</div>
                  </div>
                  <RichText text={r.note} className="sm:col-span-2 text-sm text-muted" />
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <Card className="p-5 sm:p-6 bg-accent-soft border-transparent">
          <div className="text-sm font-semibold text-accent">Remember</div>
          <RichText text={lesson.summary} className="mt-2" />
        </Card>
      </Reveal>

      <div className="flex flex-wrap gap-3 pt-2">
        <button onClick={onPractice} className={btn.primary}>
          Practise this topic
        </button>
        <button onClick={regenerate} className={btn.secondary}>
          Explain it differently
        </button>
      </div>
    </div>
  );
}
