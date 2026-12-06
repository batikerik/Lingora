import type { LevelId } from "@/lib/curriculum";
import { Fragment, type ReactNode } from "react";

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-accent-ink px-5 py-3 font-medium shadow-[0_8px_24px_-12px] shadow-accent hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-10px] active:translate-y-0 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 transition-all duration-200",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 font-medium hover:bg-surface-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] disabled:opacity-50 disabled:translate-y-0 transition-all duration-200",
};

// Each level gets its own hue, moving from green (start) to violet (mastery).
const LEVEL_HUE: Record<LevelId, number> = { A0: 150, A1: 170, A2: 195, B1: 220, B2: 250, C1: 280, C2: 310 };

export function LevelBadge({ level, size = "md" }: { level: LevelId; size?: "md" | "lg" }) {
  const hue = LEVEL_HUE[level];
  return (
    <span
      className={`inline-grid place-items-center rounded-xl font-display font-semibold ${
        size === "lg" ? "size-14 text-xl" : "size-10 text-sm"
      }`}
      style={{ background: `oklch(0.92 0.06 ${hue})`, color: `oklch(0.38 0.12 ${hue})` }}
    >
      {level}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-surface-2 overflow-hidden">
      <div
        className="grow-x h-full rounded-full bg-gradient-to-r from-accent to-[oklch(0.72_0.14_300)] transition-[width] duration-700"
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}

export function Card({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`rounded-2xl border border-line bg-surface ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Renders AI text: paragraphs split by blank lines/newlines, **bold** supported. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-3 leading-relaxed ${className}`}>
      {text
        .split(/\n+/)
        .filter((p) => p.trim())
        .map((para, i) => (
          <p key={i}>
            {para.split(/\*\*(.+?)\*\*/g).map((part, j) =>
              j % 2 ? (
                <strong key={j} className="font-semibold">
                  {part}
                </strong>
              ) : (
                <Fragment key={j}>{part}</Fragment>
              ),
            )}
          </p>
        ))}
    </div>
  );
}

export function Spinner({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="enter-fade flex flex-col items-center gap-3 text-muted py-10">
      <div className="flex gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2.5 rounded-full bg-accent animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <div>{label}</div>
      {hint && <p className="text-sm">{hint}</p>}
    </div>
  );
}

/** Placeholder shaped like the content that is loading. */
export function SkeletonLesson({ label }: { label: string }) {
  return (
    <div className="enter-fade space-y-4" aria-busy>
      <p className="text-sm text-muted">{label}</p>
      <div className="skeleton h-5 w-11/12" />
      <div className="skeleton h-5 w-4/5" />
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-line bg-surface p-5 space-y-3">
          <div className="skeleton h-6 w-1/3" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-12 w-full" />
        </div>
      ))}
    </div>
  );
}

export function DemoNotice() {
  return (
    <div className="rounded-xl border border-warn/30 bg-warn-soft text-warn px-4 py-3 text-sm">
      Demo mode: the AI is not connected yet. Add <code className="font-mono">ANTHROPIC_API_KEY</code> to{" "}
      <code className="font-mono">.env.local</code> to get real lessons and feedback.
    </div>
  );
}
