"use client";

import Link from "next/link";
import { useCourse } from "@/lib/course";
import { getLevel, levelText, topicsForLevel, type LevelId } from "@/lib/curriculum";
import { LANGUAGES } from "@/lib/languages";
import { readingsForLevel } from "@/lib/reading";
import { textbooksForLevel } from "@/lib/textbooks";
import { BookMap } from "./book-map";
import { TopicList } from "./topic-list";
import { LevelBadge, btn } from "./ui";

/** A level page for whichever language the visitor is learning. */
export function LevelView({ levelId }: { levelId: LevelId }) {
  const course = useCourse();
  const level = getLevel(levelId)!;
  const text = levelText(level, course);
  const readings = readingsForLevel(level.id, course);
  const books = course === "en" ? textbooksForLevel(level.id) : [];

  return (
    <div key={course} className="enter-fade">
      <Link href="/levels" className="text-sm text-muted hover:text-ink">
        ← All levels
      </Link>
      <div className="mt-4 flex items-center gap-4">
        <LevelBadge level={level.id} size="lg" />
        <div>
          <p className="text-sm font-medium text-accent">{LANGUAGES[course].name}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">{level.name}</h1>
          <p className="text-muted">{text.tagline}</p>
        </div>
      </div>
      <p className="mt-4 text-muted max-w-2xl">{text.description}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={`/reading?level=${level.id.toLowerCase()}`} className={btn.secondary}>
          {readings.length ? `Reading: ${readings.length} texts with tests` : `Reading texts for ${level.id}`}
        </Link>
        <Link href="/speak" className={btn.secondary}>
          Speaking practice
        </Link>
      </div>
      {books.length > 0 && (
        <div className="mt-8">
          <BookMap books={books} />
        </div>
      )}
      <div className="mt-10">
        <TopicList topics={topicsForLevel(level.id, course)} />
      </div>
    </div>
  );
}
