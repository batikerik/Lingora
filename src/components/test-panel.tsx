"use client";

import { useEffect, useState } from "react";
import { callAi } from "@/lib/api";
import type { Topic } from "@/lib/curriculum";
import { LANGUAGES, type Lang } from "@/lib/languages";
import { MASTERED, addXp, recordTest, useProgress } from "@/lib/progress";
import type { CheckResult, Question, QuestionResult, Test } from "@/lib/types";
import { Card, DemoNotice, Spinner, btn } from "./ui";

type Phase = "idle" | "loading" | "answering" | "checking" | "done";

const typeLabel = (type: Question["type"], lang: Lang) =>
  ({
    choice: "Choose the right option",
    fill: "Fill in the gap",
    translate: `Translate into ${LANGUAGES[lang].name}`,
    fix: "Find and fix the mistake",
  })[type];

export function TestPanel({ topic }: { topic: Topic }) {
  const progress = useProgress()[topic.id];
  const [phase, setPhase] = useState<Phase>("idle");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CheckResult | null>(null);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setPhase("loading");
    setError("");
    setResult(null);
    try {
      const res = await callAi<Test>("/api/test", { topicId: topic.id, focus: progress?.mistakes ?? [] });
      setQuestions(res.data.questions);
      // "Fix" questions start with the faulty sentence so the learner edits it in place.
      setAnswers(Object.fromEntries(res.data.questions.map((q) => [q.id, q.type === "fix" ? q.prompt : ""])));
      setDemo(res.demo);
      setPhase("answering");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create a test.");
      setPhase("idle");
    }
  }

  async function submit() {
    setPhase("checking");
    setError("");
    try {
      const res = await callAi<CheckResult>("/api/check", { topicId: topic.id, questions, answers });
      const correct = res.data.results.filter((r) => r.correct).length;
      const score = Math.round((correct / questions.length) * 100);
      const byId = new Map(questions.map((q) => [q.id, q]));
      const mistakes = res.data.results
        .filter((r) => !r.correct)
        .map((r) => `${byId.get(r.id)?.prompt ?? ""} → ${r.correctAnswer}`.slice(0, 160));
      recordTest(topic.id, score, mistakes, { questions, answers, results: res.data.results });
      addXp(topic.lang, correct * 2);
      setResult(res.data);
      setPhase("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check the answers.");
      setPhase("answering");
    }
  }

  if (phase === "idle") {
    return (
      <Card className="p-6 sm:p-8 text-center">
        <h2 className="font-display text-2xl font-semibold">Ready to practise?</h2>
        <p className="mt-2 text-muted max-w-md mx-auto">
          The AI will write a new test with 8 questions on this topic
          {progress?.mistakes.length ? ", including the points you got wrong last time" : ""}.
        </p>
        {progress && progress.attempts > 0 && (
          <p className="mt-3 text-sm text-muted">
            Best score: <span className="font-semibold text-ink">{progress.bestScore}%</span> · {progress.attempts}{" "}
            {progress.attempts === 1 ? "attempt" : "attempts"}
          </p>
        )}
        {error && <p className="mt-4 text-bad text-sm">{error}</p>}
        <button onClick={start} className={`${btn.primary} mt-6`}>
          Start the test
        </button>
      </Card>
    );
  }

  if (phase === "loading") return <Spinner label="Writing a test for you…" hint="This usually takes 10–20 seconds." />;

  const resultById = new Map(result?.results.map((r) => [r.id, r]));
  const score = result ? Math.round((result.results.filter((r) => r.correct).length / questions.length) * 100) : 0;
  const unanswered = questions.filter((q) => !answers[q.id]?.trim()).length;

  return (
    <div className="space-y-4">
      {demo && <DemoNotice />}

      {result && (
        <Card className={`pop p-6 border-transparent ${score >= MASTERED ? "bg-good-soft" : "bg-warn-soft"}`}>
          <div className="flex items-baseline gap-3">
            <span className={`font-display text-5xl font-semibold ${score >= MASTERED ? "text-good" : "text-warn"}`}>
              <CountUp to={score} />%
            </span>
            <span className="text-muted">
              {result.results.filter((r) => r.correct).length} of {questions.length} correct
            </span>
          </div>
          <p className="mt-3 leading-relaxed">{result.feedback}</p>
        </Card>
      )}

      {questions.map((q, i) => (
        <QuestionCard
          key={q.id}
          index={i}
          question={q}
          value={answers[q.id] ?? ""}
          onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
          result={resultById.get(q.id)}
          disabled={phase !== "answering"}
          lang={topic.lang}
        />
      ))}

      {error && <p className="text-bad text-sm">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        {phase === "done" ? (
          <button onClick={start} className={btn.primary}>
            New test
          </button>
        ) : (
          <>
            <button onClick={submit} disabled={phase === "checking"} className={btn.primary}>
              {phase === "checking" ? "Checking…" : "Check my answers"}
            </button>
            {unanswered > 0 && phase === "answering" && (
              <span className="text-sm text-muted">
                {unanswered} {unanswered === 1 ? "question" : "questions"} left blank
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function QuestionCard({
  index,
  question: q,
  value,
  onChange,
  result,
  disabled,
  lang,
}: {
  index: number;
  question: Question;
  value: string;
  onChange: (v: string) => void;
  result?: QuestionResult;
  disabled: boolean;
  lang: Lang;
}) {
  const border = result ? (result.correct ? "border-good/40" : "border-bad/40 shake") : "";

  return (
    <div className="enter" style={{ "--i": index } as React.CSSProperties}>
    <Card className={`p-5 transition-colors duration-500 ${border}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          {index + 1}. {typeLabel(q.type, lang)}
        </span>
        {result && (
          <span
            style={{ animationDelay: `${index * 80}ms` }}
            className={`pop rounded-full px-2.5 py-0.5 text-xs font-medium ${
              result.correct ? "bg-good-soft text-good" : "bg-bad-soft text-bad"
            }`}
          >
            {result.correct ? "Correct" : "Mistake"}
          </span>
        )}
      </div>
      <p className="mt-2 text-lg font-medium">{q.prompt}</p>

      <div className="mt-3">
        {q.type === "choice" && q.options ? (
          <div className="flex flex-wrap gap-2">
            {q.options.map((opt) => {
              const selected = value === opt;
              const isAnswer = result && opt.trim().toLowerCase() === result.correctAnswer.trim().toLowerCase();
              return (
                <button
                  key={opt}
                  disabled={disabled}
                  onClick={() => onChange(opt)}
                  className={`rounded-xl border px-4 py-2 text-left transition-all duration-200 active:scale-95 ${
                    result && isAnswer
                      ? "border-good bg-good-soft text-good"
                      : result && selected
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
        ) : result ? (
          <div className="rounded-xl bg-surface-2 px-4 py-3">
            {value.trim() ? <Highlighted text={value} mistake={result.mistake} /> : <span className="text-muted">No answer</span>}
          </div>
        ) : (
          <input
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            placeholder={q.type === "fill" ? "Your word(s) for the gap" : `Type your answer in ${LANGUAGES[lang].name}`}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        )}
      </div>

      {result && (
        <div className="enter mt-3 space-y-1 text-sm" style={{ "--i": 2 } as React.CSSProperties}>
          {!result.correct && (
            <p>
              <span className="text-muted">Correct answer: </span>
              <span className="font-medium text-good">{result.correctAnswer}</span>
            </p>
          )}
          <p className="text-muted leading-relaxed">{result.explanation}</p>
        </div>
      )}
    </Card>
    </div>
  );
}

/** Counts up from 0 to `to` once, for the test score. */
function CountUp({ to }: { to: number }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <>{value}</>;
}

/** Underlines the fragment the AI marked as wrong. */
function Highlighted({ text, mistake }: { text: string; mistake: string }) {
  const at = mistake ? text.toLowerCase().indexOf(mistake.toLowerCase()) : -1;
  if (at < 0) return <span className={mistake ? "text-bad" : ""}>{text}</span>;
  return (
    <span>
      {text.slice(0, at)}
      <mark className="bg-bad-soft text-bad rounded px-0.5 underline decoration-wavy decoration-bad/70 underline-offset-4">
        {text.slice(at, at + mistake.length)}
      </mark>
      {text.slice(at + mistake.length)}
    </span>
  );
}
