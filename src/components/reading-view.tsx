"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { LANGUAGES, type Lang } from "@/lib/languages";
import { MASTERED, addXp, recordTest } from "@/lib/progress";
import { sameAnswer, wordCount, type Reading, type ReadingQuestion } from "@/lib/reading";
import { Card, LevelBadge, btn } from "./ui";

const TYPE_LABEL: Record<ReadingQuestion["type"], string> = {
  choice: "Choose the right answer",
  truefalse: "True or false?",
  gap: "Complete the sentence",
};

/** A text with tap-to-translate words, read-aloud and a comprehension test checked instantly. */
export function ReadingView({ reading, track = true }: { reading: Reading; track?: boolean }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);

  const results = useMemo(
    () => reading.questions.map((q, i) => (checked ? sameAnswer(answers[i] ?? "", q) : null)),
    [checked, answers, reading.questions],
  );
  const correct = results.filter(Boolean).length;
  const score = Math.round((correct / reading.questions.length) * 100);
  const answeredAll = reading.questions.every((_, i) => answers[i]?.trim());

  function check() {
    setChecked(true);
    const mistakes = reading.questions
      .filter((q, i) => !sameAnswer(answers[i] ?? "", q))
      .map((q) => `${q.prompt} → ${q.answer}`.slice(0, 160));
    const total = reading.questions.length;
    const right = total - mistakes.length;
    if (track) recordTest(`reading:${reading.id}`, Math.round((right / total) * 100), mistakes);
    addXp(reading.lang ?? "en", right * 2);
    setTimeout(() => document.getElementById("reading-results")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function retry() {
    setChecked(false);
    setAnswers({});
    document.getElementById("reading-questions")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="space-y-8">
      <header className="enter">
        <div className="flex items-center gap-3">
          <LevelBadge level={reading.level} />
          <div className="text-sm text-muted">
            {wordCount(reading.text)} words · about {Math.max(1, Math.round(wordCount(reading.text) / 120))} min
          </div>
        </div>
        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-semibold tracking-tight">{reading.title}</h1>
        <p className="mt-2 text-muted">{reading.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {reading.focus.map((f) => (
            <span key={f} className="rounded-full bg-accent-soft text-accent px-3 py-1 text-xs font-medium">
              {f}
            </span>
          ))}
        </div>
      </header>

      <Card className="enter p-5 sm:p-8" style={{ "--i": 1 } as React.CSSProperties}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className="text-sm text-muted">Tap the underlined words to see the translation.</p>
          <ListenButton text={reading.text} level={reading.level} lang={reading.lang ?? "en"} />
        </div>
        <ArticleText text={reading.text} glossary={reading.glossary} />
      </Card>

      <section id="reading-questions" className="space-y-4 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Check your understanding</h2>

        {checked && (
          <div id="reading-results" className="scroll-mt-24">
            <Card className={`pop p-6 border-transparent ${score >= MASTERED ? "bg-good-soft" : "bg-warn-soft"}`}>
              <div className="flex items-baseline gap-3">
                <span className={`font-display text-5xl font-semibold ${score >= MASTERED ? "text-good" : "text-warn"}`}>
                  {score}%
                </span>
                <span className="text-muted">
                  {correct} of {reading.questions.length} correct
                </span>
              </div>
              <p className="mt-2">
                {score === 100
                  ? "Отлично! Вы поняли текст полностью."
                  : score >= MASTERED
                    ? "Хороший результат. Посмотрите объяснения к ошибкам ниже."
                    : "Перечитайте текст и посмотрите объяснения — потом попробуйте ещё раз."}
              </p>
            </Card>
          </div>
        )}

        {reading.questions.map((q, i) => (
          <QuestionBlock
            key={i}
            index={i}
            q={q}
            value={answers[i] ?? ""}
            onChange={(v) => setAnswers((a) => ({ ...a, [i]: v }))}
            result={results[i]}
          />
        ))}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {checked ? (
            <button onClick={retry} className={btn.primary}>
              Try again
            </button>
          ) : (
            <>
              <button onClick={check} className={btn.primary}>
                Check my answers
              </button>
              {!answeredAll && <span className="text-sm text-muted">Some questions are still empty.</span>}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function QuestionBlock({
  index,
  q,
  value,
  onChange,
  result,
}: {
  index: number;
  q: ReadingQuestion;
  value: string;
  onChange: (v: string) => void;
  result: boolean | null;
}) {
  const done = result !== null;
  return (
    <div className="enter" style={{ "--i": index } as React.CSSProperties}>
      <Card className={`p-5 transition-colors duration-500 ${done ? (result ? "border-good/40" : "border-bad/40 shake") : ""}`}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            {index + 1}. {TYPE_LABEL[q.type]}
          </span>
          {done && (
            <span
              className={`pop rounded-full px-2.5 py-0.5 text-xs font-medium ${
                result ? "bg-good-soft text-good" : "bg-bad-soft text-bad"
              }`}
            >
              {result ? "Correct" : "Mistake"}
            </span>
          )}
        </div>
        <p className="mt-2 text-lg font-medium">{q.prompt}</p>

        <div className="mt-3">
          {q.options ? (
            <div className="flex flex-wrap gap-2">
              {q.options.map((opt) => {
                const selected = value === opt;
                const isAnswer = done && opt === q.answer;
                return (
                  <button
                    key={opt}
                    disabled={done}
                    onClick={() => onChange(opt)}
                    className={`rounded-xl border px-4 py-2 text-left transition-all duration-200 active:scale-95 ${
                      isAnswer
                        ? "border-good bg-good-soft text-good"
                        : done && selected
                          ? "border-bad bg-bad-soft text-bad"
                          : selected
                            ? "border-accent bg-accent-soft text-accent"
                            : "border-line hover:bg-surface-2"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <input
              value={value}
              disabled={done}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Type the missing word"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={`w-full max-w-xs rounded-xl border px-4 py-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 ${
                done ? (result ? "border-good bg-good-soft" : "border-bad bg-bad-soft") : "border-line bg-surface"
              }`}
            />
          )}
        </div>

        {done && (
          <div className="enter mt-3 space-y-1 text-sm">
            {!result && (
              <p>
                <span className="text-muted">Correct answer: </span>
                <span className="font-medium text-good">{q.answer}</span>
              </p>
            )}
            <p className="text-muted leading-relaxed">{q.explain}</p>
          </div>
        )}
      </Card>
    </div>
  );
}

/** Renders paragraphs and turns the first use of every glossary word into a tap-to-translate word. */
function ArticleText({ text, glossary }: { text: string; glossary: Reading["glossary"] }) {
  const paragraphs = useMemo(() => {
    const words = [...glossary].filter((g) => g.word.trim()).sort((a, b) => b.word.length - a.word.length);
    if (!words.length) return text.split(/\n\s*\n/).map((p) => [p]);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`\\b(${words.map((w) => escape(w.word)).join("|")})\\b`, "gi");
    const used = new Set<string>();

    return text.split(/\n\s*\n/).map((para) => {
      const parts: (string | { word: string; ru: string })[] = [];
      let last = 0;
      for (const m of para.matchAll(pattern)) {
        const key = m[0].toLowerCase();
        const entry = words.find((w) => w.word.toLowerCase() === key);
        if (!entry || used.has(key)) continue;
        used.add(key);
        parts.push(para.slice(last, m.index), { word: m[0], ru: entry.ru });
        last = m.index! + m[0].length;
      }
      parts.push(para.slice(last));
      return parts;
    });
  }, [text, glossary]);

  return (
    <div className="space-y-4 text-lg leading-[1.8]">
      {paragraphs.map((parts, i) => (
        <p key={i} className="whitespace-pre-line">
          {parts.map((part, j) =>
            typeof part === "string" ? (
              <Fragment key={j}>{part}</Fragment>
            ) : (
              <span
                key={j}
                tabIndex={0}
                className="group relative cursor-help rounded underline decoration-dotted decoration-accent underline-offset-4 outline-none focus:bg-accent-soft hover:bg-accent-soft transition-colors"
              >
                {part.word}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-1/2 bottom-full z-10 mb-2 w-max max-w-[16rem] -translate-x-1/2 translate-y-1 rounded-lg bg-ink px-3 py-1.5 text-sm leading-snug text-bg opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100"
                >
                  {part.ru}
                </span>
              </span>
            ),
          )}
        </p>
      ))}
    </div>
  );
}

/** Reads the text aloud with the browser's built-in English voice. */
function ListenButton({ text, level, lang }: { text: string; level: string; lang: Lang }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    // speechSynthesis only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  if (!supported) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const wanted = LANGUAGES[lang].speech;
    utterance.voice =
      voices.find((v) => v.lang === wanted) ?? voices.find((v) => v.lang.startsWith(lang)) ?? null;
    utterance.lang = utterance.voice?.lang ?? wanted;
    utterance.rate = ["A0", "A1", "A2"].includes(level) ? 0.85 : 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button onClick={toggle} className={`${btn.secondary} !py-2 !px-4 text-sm`}>
      <span aria-hidden className={speaking ? "animate-pulse" : ""}>
        {speaking ? "■" : "▶"}
      </span>
      {speaking ? "Stop" : "Listen"}
    </button>
  );
}
