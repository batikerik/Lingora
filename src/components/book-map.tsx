"use client";

import Link from "next/link";
import { useState } from "react";
import { getTopic } from "@/lib/curriculum";
import { topicStatus, useProgress } from "@/lib/progress";
import { getReading } from "@/lib/reading";
import type { Textbook } from "@/lib/textbooks";
import { Reveal } from "./reveal";

/** Unit-by-unit links for learners who study with a coursebook in class. */
export function BookMap({ books }: { books: Textbook[] }) {
  const [bookId, setBookId] = useState(books[0]?.id);
  const [open, setOpen] = useState<number | null>(1);
  const progress = useProgress();
  const book = books.find((b) => b.id === bookId) ?? books[0];
  if (!book) return null;

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold">Studying with a textbook?</h2>
      <p className="mt-1 text-sm text-muted max-w-2xl">
        Choose your coursebook and open a unit: you will see the Lingora lessons and reading texts for the same grammar
        and vocabulary.
      </p>

      <div className="mt-4 inline-flex flex-wrap rounded-xl bg-surface-2 p-1">
        {books.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              setBookId(b.id);
              setOpen(1);
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              b.id === book.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      <div className="mt-5 divide-y divide-line border-y border-line">
        {book.units.map((u, i) => {
          const isOpen = open === u.unit;
          const topics = u.topics.map(getTopic).filter((t) => !!t);
          const mastered = topics.filter((t) => topicStatus(progress[t.id]) === "mastered").length;
          return (
            <Reveal key={`${book.id}-${u.unit}`} index={i % 4}>
              <button
                onClick={() => setOpen(isOpen ? null : u.unit)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-4 py-3 text-left group"
              >
                <span className="grid place-items-center size-9 shrink-0 rounded-lg bg-accent-soft font-display font-semibold text-accent transition-transform duration-300 group-hover:scale-110">
                  {u.unit}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium">Unit {u.unit}</span>
                  <span className="block text-sm text-muted truncate">{u.covers}</span>
                </span>
                <span className="text-xs text-muted tabular-nums shrink-0">
                  {mastered}/{topics.length}
                </span>
                <span
                  aria-hidden
                  className={`text-muted transition-transform duration-300 ${isOpen ? "rotate-90" : ""}`}
                >
                  ›
                </span>
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-4 pl-13 grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted">Lessons</div>
                      <ul className="mt-2 space-y-1">
                        {topics.map((t) => (
                          <li key={t.id}>
                            <Link href={`/topics/${t.id}`} className="text-sm hover:text-accent transition-colors">
                              <span className="text-muted">{t.level} · </span>
                              {t.title}
                              {topicStatus(progress[t.id]) === "mastered" && <span className="text-good"> ✓</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted">Reading</div>
                      <ul className="mt-2 space-y-1">
                        {u.readings.map((id) => {
                          const r = getReading(id);
                          if (!r) return null;
                          const best = progress[`reading:${id}`]?.bestScore;
                          return (
                            <li key={id}>
                              <Link href={`/reading/${id}`} className="text-sm hover:text-accent transition-colors">
                                {r.title}
                                {best ? <span className="text-muted"> · {best}%</span> : null}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
