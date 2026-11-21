"use client";

import Link from "next/link";
import { KIND_LABEL, type Topic, type TopicKind } from "@/lib/curriculum";
import { topicStatus, useProgress } from "@/lib/progress";

const KINDS: TopicKind[] = ["grammar", "vocabulary", "skills"];

const STATUS = {
  new: { label: "New", cls: "bg-surface-2 text-muted" },
  started: { label: "In progress", cls: "bg-warn-soft text-warn" },
  mastered: { label: "Mastered", cls: "bg-good-soft text-good" },
};

export function TopicList({ topics }: { topics: Topic[] }) {
  const progress = useProgress();

  return (
    <div className="space-y-10">
      {KINDS.map((kind) => {
        const group = topics.filter((t) => t.kind === kind);
        if (!group.length) return null;
        return (
          <section key={kind}>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{KIND_LABEL[kind]}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {group.map((topic, i) => {
                const p = progress[topic.id];
                const status = STATUS[topicStatus(p)];
                return (
                  <Link
                    key={topic.id}
                    href={`/topics/${topic.id}`}
                    style={{ "--i": i } as React.CSSProperties}
                    className="enter lift group flex items-start justify-between gap-3 rounded-xl border border-line bg-surface p-4 hover:border-accent/50"
                  >
                    <div className="min-w-0">
                      <div className="font-medium group-hover:text-accent transition-colors">{topic.title}</div>
                      <div className="mt-0.5 text-sm text-muted">{topic.summary}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.cls}`}>
                        {status.label}
                      </span>
                      {p && p.attempts > 0 && (
                        <span className="text-xs text-muted tabular-nums">Best {p.bestScore}%</span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
