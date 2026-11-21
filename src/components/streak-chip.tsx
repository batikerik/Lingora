"use client";

import Link from "next/link";
import { useCourse } from "@/lib/course";
import { useXp } from "@/lib/progress";
import { Icon } from "./icons";

/** Streak and today's XP in the header; links to Practice. */
export function StreakChip() {
  const stats = useXp(useCourse());
  return (
    <Link
      href="/practice"
      title={`${stats.streak}-day streak · ${stats.today} XP today`}
      className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold tabular-nums transition-colors hover:bg-surface-2 ${
        stats.streak ? "text-warn" : "text-muted"
      }`}
    >
      <Icon.flame className="size-4" />
      {stats.streak}
    </Link>
  );
}
