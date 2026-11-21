import type { Metadata } from "next";
import { Suspense } from "react";
import { ReadingHub } from "@/components/reading-hub";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = { title: "Reading — Lingora" };

export default function ReadingPage() {
  return (
    <div>
      <h1 className="enter font-display text-3xl sm:text-4xl font-semibold tracking-tight">Reading</h1>
      <p className="enter mt-2 text-muted max-w-2xl" style={{ "--i": 1 } as React.CSSProperties}>
        Read short texts at your level, tap new words to see the translation, listen to the text and check how well you
        understood it.
      </p>
      <div className="mt-8">
        <Suspense fallback={<Spinner label="Loading…" />}>
          <ReadingHub />
        </Suspense>
      </div>
    </div>
  );
}
