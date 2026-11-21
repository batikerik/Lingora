"use client";

import Link from "next/link";
import { useCourse } from "@/lib/course";
import { LEVELS, levelText, topicsForLevel } from "@/lib/curriculum";
import { topicStatus, useProgress } from "@/lib/progress";
import { LevelBadge, ProgressBar } from "./ui";

export function LevelGrid() {
  const progress = useProgress();
  const course = useCourse();

  return (
    <div key={course} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {LEVELS.map((level, i) => {
        const topics = topicsForLevel(level.id, course);
        const text = levelText(level, course);
        const mastered = topics.filter((t) => topicStatus(progress[t.id]) === "mastered").length;
        return (
          <Link
            key={level.id}
            href={`/levels/${level.id.toLowerCase()}`}
            style={{ "--i": i } as React.CSSProperties}
            className="enter lift group rounded-2xl border border-line bg-surface p-5 hover:border-accent/50"
          >
            <div className="flex items-center gap-3">
              <span className="inline-block transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <LevelBadge level={level.id} />
              </span>
              <div>
                <div className="font-semibold group-hover:text-accent transition-colors">{level.name}</div>
                <div className="text-sm text-muted">{text.tagline}</div>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted leading-relaxed min-h-10">{text.description}</p>
            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={(mastered / topics.length) * 100} />
              <span className="text-xs text-muted whitespace-nowrap tabular-nums">
                {mastered}/{topics.length}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
