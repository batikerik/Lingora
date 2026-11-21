"use client";

import { useEffect, useState } from "react";
import { setCourse } from "@/lib/course";
import type { Topic } from "@/lib/curriculum";
import { LessonPanel } from "./lesson-panel";
import { TestPanel } from "./test-panel";

const TABS = [
  { id: "lesson", label: "Lesson" },
  { id: "practice", label: "Practice test" },
] as const;

export function TopicView({ topic }: { topic: Topic }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("lesson");

  // Opening a Spanish topic (e.g. from a shared link) switches the site to the Spanish course.
  useEffect(() => setCourse(topic.lang), [topic.lang]);

  return (
    <div>
      <div className="inline-flex rounded-xl bg-surface-2 p-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {/* Both panels stay mounted so switching tabs keeps the lesson and test in place. */}
        <div hidden={tab !== "lesson"} className={tab === "lesson" ? "enter-fade" : ""}>
          <LessonPanel topic={topic} onPractice={() => setTab("practice")} />
        </div>
        <div hidden={tab !== "practice"} className={tab === "practice" ? "enter-fade" : ""}>
          <TestPanel topic={topic} />
        </div>
      </div>
    </div>
  );
}
