"use client";

import { setCourse, useCourse } from "@/lib/course";
import { LANG_IDS, LANGUAGES } from "@/lib/languages";

/** Compact EN / ES toggle for the header. */
export function CourseSwitcher() {
  const course = useCourse();
  return (
    <div className="flex rounded-lg bg-surface-2 p-0.5 text-[11px] sm:text-xs font-semibold" role="group" aria-label="Course">
      {LANG_IDS.map((id) => (
        <button
          key={id}
          onClick={() => setCourse(id)}
          aria-pressed={course === id}
          title={`Learn ${LANGUAGES[id].name}`}
          className={`rounded-md px-1.5 sm:px-2 py-1 transition-all duration-200 ${
            course === id ? "bg-accent text-accent-ink shadow-sm" : "text-muted hover:text-ink"
          }`}
        >
          {LANGUAGES[id].code}
        </button>
      ))}
    </div>
  );
}

/** Big course picker for the home page. */
export function CoursePicker() {
  const course = useCourse();
  const blurb: Record<string, string> = {
    en: "British and American English, from the alphabet to C2.",
    es: "Spanish of Spain, with notes on Argentine Spanish, from A0 to C2.",
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2 max-w-2xl">
      {LANG_IDS.map((id, i) => {
        const active = course === id;
        return (
          <button
            key={id}
            onClick={() => setCourse(id)}
            aria-pressed={active}
            style={{ "--i": i } as React.CSSProperties}
            className={`enter lift text-left rounded-2xl border p-4 ${
              active ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent/50"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className={`font-display text-xl font-semibold ${active ? "text-accent" : ""}`}>
                {LANGUAGES[id].native}
              </span>
              <span
                className={`grid place-items-center size-6 rounded-full border-2 transition-colors ${
                  active ? "border-accent bg-accent" : "border-line"
                }`}
              >
                {active && <span className="pop size-2 rounded-full bg-accent-ink" />}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">{blurb[id]}</p>
          </button>
        );
      })}
    </div>
  );
}
