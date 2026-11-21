import type { Metadata } from "next";
import { PracticeHome } from "@/components/practice/practice-home";

export const metadata: Metadata = { title: "Practice — Lingora" };

export default function PracticePage() {
  return (
    <div>
      <h1 className="enter font-display text-3xl sm:text-4xl font-semibold tracking-tight">Practice</h1>
      <p className="enter mt-2 text-muted max-w-2xl" style={{ "--i": 1 } as React.CSSProperties}>
        Short exercises of 2–4 minutes. Earn XP for every right answer, reach your daily goal and keep your streak going.
      </p>
      <div className="mt-8">
        <PracticeHome />
      </div>
    </div>
  );
}
