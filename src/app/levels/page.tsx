import type { Metadata } from "next";
import { CourseName } from "@/components/course-name";
import { CoursePicker } from "@/components/course-switcher";
import { LevelGrid } from "@/components/level-grid";

export const metadata: Metadata = { title: "Levels — Lingora" };

export default function LevelsPage() {
  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
        Choose your <CourseName /> level
      </h1>
      <p className="mt-2 text-muted max-w-2xl">
        Levels follow the CEFR scale. A0 is for complete beginners, C2 is near-native. A topic counts as mastered when
        you score 80% or more on a test.
      </p>
      <div className="mt-6">
        <CoursePicker />
      </div>
      <div className="mt-8">
        <LevelGrid />
      </div>
    </div>
  );
}
