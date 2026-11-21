"use client";

import { useCourse } from "@/lib/course";
import { LANGUAGES } from "@/lib/languages";

/** The name of the language being learned, e.g. "English" or "Spanish". */
export function CourseName({ native = false }: { native?: boolean }) {
  const lang = LANGUAGES[useCourse()];
  return <span key={lang.id} className="enter-fade">{native ? lang.native : lang.name}</span>;
}
