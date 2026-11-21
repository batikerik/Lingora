"use client";

import { useEffect, useState } from "react";
import { callAi } from "@/lib/api";
import type { LevelId } from "@/lib/curriculum";
import { LANGUAGES, type Lang } from "@/lib/languages";
import {
  XP,
  gradeCard,
  loadDeck,
  looseWords,
  missedWords,
  saveDeck,
  similarity,
  type CardItem,
  type DeckCard,
  type PhraseItem,
  type QuizItem,
  type WritingReview,
  type WritingTask,
} from "@/lib/practice";
import { canRecognize, canSpeak, listenOnce, speak, stopSpeaking } from "@/lib/speech";
import { Icon } from "../icons";
import { Card, RichText, Spinner, btn } from "../ui";
import type { Answer } from "./practice-session";

type Props = { onAnswer: (a: Answer) => void };

function SpeakButton({ text, lang, slow = false, label }: { text: string; lang: Lang; slow?: boolean; label?: string }) {
  const [playing, setPlaying] = useState(false);
  if (!canSpeak()) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setPlaying(true);
        speak(text, lang, { slow, onEnd: () => setPlaying(false) });
      }}
      className={`inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm font-medium transition-all hover:bg-surface-2 active:scale-95 ${
        playing ? "text-accent border-accent" : ""
      }`}
    >
      <Icon.play className={`size-5 ${playing ? "animate-pulse" : ""}`} />
      {label ?? (slow ? "Slowly" : "Listen")}
    </button>
  );
}

// ---------- Word cards ----------

export function CardExercise({
  card,
  fromDeck,
  level,
  lang,
  onAnswer,
}: Props & { card: CardItem; fromDeck: boolean; level: LevelId; lang: Lang }) {
  const [flipped, setFlipped] = useState(false);

  function grade(known: boolean) {
    const deck = loadDeck(lang);
    const current: DeckCard = deck[card.word] ?? { ...card, level, box: 0, due: 0 };
    deck[card.word] = gradeCard(current, known);
    saveDeck(lang, deck);
    onAnswer({ correct: known, xp: known ? XP.cardKnown : XP.cardReview, auto: true });
  }

  return (
    <div className="space-y-6">
      <p className="text-center text-sm text-muted">
        {fromDeck ? "Review: do you remember this word?" : "New word: do you know it?"} Tap the card to turn it over.
      </p>
      <div className="flip mx-auto max-w-md">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setFlipped((f) => !f)}
          className={`flip-inner cursor-pointer ${flipped ? "is-flipped" : ""}`}
        >
          <div className="flip-face grid min-h-64 place-items-center rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
            <div>
              <div className="font-display text-4xl font-semibold">{card.word}</div>
              <div className="mt-5">
                <SpeakButton text={card.word} lang={lang} />
              </div>
            </div>
          </div>
          <div className="flip-face flip-back grid place-items-center rounded-3xl border border-accent/40 bg-accent-soft p-8 text-center">
            <div>
              <div className="text-2xl font-semibold text-accent">{card.ru}</div>
              <p className="mt-4 font-medium">{card.example}</p>
              <p className="text-sm text-muted">{card.exampleRu}</p>
              <div className="mt-4">
                <SpeakButton text={card.example} lang={lang} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
        <button onClick={() => grade(false)} className={`${btn.secondary} !border-bad/40 !text-bad`}>
          I didn&apos;t know
        </button>
        <button onClick={() => grade(true)} className={`${btn.primary} !bg-good`}>
          I knew it
        </button>
      </div>
    </div>
  );
}

// ---------- Quick test (also used for reading questions) ----------

export function QuizExercise({
  item,
  answered,
  onAnswer,
  xp = XP.quiz,
}: Props & { item: QuizItem; answered: boolean; xp?: number }) {
  const [picked, setPicked] = useState<string | null>(null);

  function choose(option: string) {
    if (answered) return;
    setPicked(option);
    const correct = option === item.answer;
    onAnswer({
      correct,
      xp: correct ? xp : 0,
      detail: (
        <>
          {!correct && (
            <p>
              Correct answer: <span className="font-semibold">{item.answer}</span>
            </p>
          )}
          <RichText text={item.explain} className="text-muted" />
        </>
      ),
    });
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-semibold leading-snug">{item.prompt}</h2>
      <div className="grid gap-2">
        {item.options.map((opt, i) => {
          const isAnswer = answered && opt === item.answer;
          const isWrongPick = answered && opt === picked && opt !== item.answer;
          return (
            <button
              key={opt}
              disabled={answered}
              onClick={() => choose(opt)}
              style={{ "--i": i } as React.CSSProperties}
              className={`enter flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-lg transition-all duration-200 active:scale-[0.98] ${
                isAnswer
                  ? "pop border-good bg-good-soft text-good"
                  : isWrongPick
                    ? "shake border-bad bg-bad-soft text-bad"
                    : "border-line bg-surface hover:border-accent/60"
              }`}
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-current/30 text-sm font-semibold opacity-70">
                {i + 1}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Listening ----------

export function ListenExercise({
  item,
  index,
  pool,
  lang,
  answered,
  onAnswer,
}: Props & { item: PhraseItem; index: number; pool: string[]; lang: Lang; answered: boolean }) {
  // Even items: type what you hear. Odd items: pick the meaning.
  const mode = index % 2 === 0 ? "type" : "choose";
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => speak(item.text, lang), 400);
    return () => {
      clearTimeout(timer);
      stopSpeaking();
    };
  }, [item.text, lang]);

  // Two other translations from this session as wrong options, in a stable order.
  const others = pool.filter((p) => p && p !== item.ru);
  const options = [item.ru, others[index % others.length], others[(index + 2) % others.length]]
    .filter((o, i, all) => o && all.indexOf(o) === i)
    .sort((a, b) => ((a.length * 7 + index) % 5) - ((b.length * 7 + index) % 5));

  function checkTyped() {
    const score = similarity(item.text, typed);
    const correct = score >= 0.85;
    onAnswer({
      correct,
      xp: correct ? XP.listening : 0,
      detail: (
        <>
          <p>
            {item.text.split(/\s+/).map((w, i) => {
              const hit = looseWords(typed).includes(looseWords(w)[0] ?? "");
              return (
                <span key={i} className={hit ? "" : "rounded bg-bad/15 px-0.5 font-semibold"}>
                  {w}{" "}
                </span>
              );
            })}
          </p>
          <p className="text-muted">{item.ru}</p>
        </>
      ),
    });
  }

  function choose(option: string) {
    const correct = option === item.ru;
    onAnswer({
      correct,
      xp: correct ? XP.listening : 0,
      detail: (
        <>
          <p className="font-semibold">{item.text}</p>
          <p className="text-muted">{item.ru}</p>
        </>
      ),
    });
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">{mode === "type" ? "Type what you hear" : "What does it mean?"}</h2>
      {!canSpeak() && <p className="text-sm text-warn">This browser can&apos;t read text aloud. Try Chrome, Edge or Safari.</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => speak(item.text, lang)}
          className="pop grid size-20 place-items-center rounded-3xl bg-accent text-accent-ink shadow-[0_10px_30px_-10px] shadow-accent transition-transform hover:scale-105 active:scale-95"
          aria-label="Play again"
        >
          <Icon.play className="size-9" />
        </button>
        <SpeakButton text={item.text} lang={lang} slow />
      </div>

      {mode === "type" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!answered && typed.trim()) checkTyped();
          }}
          className="space-y-3"
        >
          <textarea
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={answered}
            rows={2}
            autoFocus
            placeholder={`Type in ${LANGUAGES[lang].name}`}
            autoCapitalize="off"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!answered && typed.trim()) checkTyped();
              }
            }}
            className="w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-lg outline-none focus:border-accent"
          />
          {!answered && (
            <button disabled={!typed.trim()} className={btn.primary}>
              Check
            </button>
          )}
        </form>
      ) : (
        <div className="grid gap-2">
          {options.map((opt, i) => (
            <button
              key={opt}
              disabled={answered}
              onClick={() => choose(opt)}
              style={{ "--i": i } as React.CSSProperties}
              className={`enter rounded-2xl border-2 px-4 py-3.5 text-left text-lg transition-all active:scale-[0.98] ${
                answered && opt === item.ru ? "pop border-good bg-good-soft text-good" : "border-line bg-surface hover:border-accent/60"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Speaking ----------

export function SpeakExercise({ item, lang, answered, onAnswer }: Props & { item: PhraseItem; lang: Lang; answered: boolean }) {
  const [state, setState] = useState<"idle" | "listening" | "result">("idle");
  const [heard, setHeard] = useState("");
  const [tries, setTries] = useState(0);
  const [problem, setProblem] = useState("");
  const supported = canRecognize();

  function record() {
    setProblem("");
    setState("listening");
    stopSpeaking();
    listenOnce(lang, (text, error) => {
      if (error && error !== "no-speech") {
        setProblem(error === "not-allowed" ? "Allow the microphone in your browser to use this exercise." : "Could not hear you. Try again.");
        setState("idle");
        return;
      }
      setHeard(text);
      setTries((t) => t + 1);
      setState("result");
      const score = similarity(item.text, text);
      if (score >= 0.75) {
        onAnswer({
          correct: true,
          xp: XP.speaking,
          detail: <p className="text-muted">We heard: «{text}»</p>,
        });
      }
    });
  }

  function giveUp() {
    onAnswer({
      correct: false,
      xp: 0,
      detail: (
        <>
          <p className="font-semibold">{item.text}</p>
          <p className="text-muted">{heard ? `We heard: «${heard}»` : "No problem — try this one again next time."}</p>
        </>
      ),
    });
  }

  const score = heard ? similarity(item.text, heard) : 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Say this out loud</h2>
      <Card className="p-6">
        <p className="font-display text-3xl font-semibold leading-snug">
          {state === "result" && score < 0.75
            ? missedWords(item.text, heard).map((w, i) => (
                <span key={i} className={w.missed ? "text-bad underline decoration-wavy decoration-bad/60 underline-offset-4" : "text-good"}>
                  {w.word}{" "}
                </span>
              ))
            : item.text}
        </p>
        <p className="mt-2 text-muted">{item.ru}</p>
        <div className="mt-4">
          <SpeakButton text={item.text} lang={lang} label="Hear it first" />
        </div>
      </Card>

      {!supported ? (
        <div className="space-y-3">
          <p className="text-sm text-warn">
            Speech recognition isn&apos;t available in this browser. Chrome, Edge or Safari support it.
          </p>
          <button onClick={giveUp} className={btn.secondary}>
            Skip
          </button>
        </div>
      ) : (
        !answered && (
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={record}
              disabled={state === "listening"}
              aria-label="Speak"
              className={`relative grid size-24 place-items-center rounded-full text-accent-ink transition-transform active:scale-95 ${
                state === "listening" ? "bg-bad" : "bg-accent hover:scale-105"
              }`}
            >
              {state === "listening" && <span className="ripple text-bad" style={{ inset: 0 }} />}
              <Icon.speaking className="size-10" />
            </button>
            <p className="text-sm text-muted">
              {state === "listening"
                ? "Listening… speak now"
                : state === "result"
                  ? `We heard: «${heard || "nothing"}». The red words were missing — try again.`
                  : "Tap the microphone and say the phrase"}
            </p>
            {problem && <p className="text-sm text-bad">{problem}</p>}
            {tries > 0 && (
              <button onClick={giveUp} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
                Skip this phrase
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
}

// ---------- Writing ----------

export function WriteExercise({ item, level, lang, onAnswer }: Props & { item: WritingTask; level: LevelId; lang: Lang }) {
  const [text, setText] = useState("");
  const [showExample, setShowExample] = useState(false);
  const [checking, setChecking] = useState(false);
  const [review, setReview] = useState<WritingReview | null>(null);
  const [error, setError] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  async function check() {
    setChecking(true);
    setError("");
    try {
      const res = await callAi<WritingReview>("/api/practice/writing", { level, lang, task: item.task, text });
      setReview(res.data);
      onAnswer({
        correct: res.data.score >= 6,
        xp: res.data.score * XP.writingPerPoint,
        detail: <p>{res.data.comment}</p>,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check your text.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-semibold leading-snug">{item.task}</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={!!review || checking}
        rows={6}
        placeholder={`Write in ${LANGUAGES[lang].name}…`}
        className="w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-lg leading-relaxed outline-none focus:border-accent"
      />
      <div className="flex flex-wrap items-center gap-3">
        {!review && (
          <button onClick={check} disabled={checking || words < Math.min(3, item.minWords)} className={btn.primary}>
            {checking ? "Checking…" : "Check my text"}
          </button>
        )}
        <span className={`text-sm tabular-nums ${words >= item.minWords ? "text-good" : "text-muted"}`}>
          {words} / {item.minWords}+ words
        </span>
        {!review && (
          <button onClick={() => setShowExample((s) => !s)} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
            {showExample ? "Hide example" : "Show an example"}
          </button>
        )}
      </div>
      {showExample && !review && (
        <Card className="enter-fade p-4 bg-surface-2 border-transparent">
          <p className="text-sm text-muted">Example answer:</p>
          <p className="mt-1">{item.example}</p>
        </Card>
      )}
      {checking && <Spinner label="Reading your text…" />}
      {error && <p className="text-sm text-bad">{error}</p>}

      {review && (
        <div className="space-y-4">
          <Card className="pop p-5 flex items-center gap-4">
            <div className={`font-display text-5xl font-semibold ${review.score >= 6 ? "text-good" : "text-warn"}`}>
              {review.score}
              <span className="text-xl text-muted">/10</span>
            </div>
            <RichText text={review.comment} className="text-sm" />
          </Card>
          <Card className="enter p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Corrected version</div>
            <p className="mt-2 text-lg leading-relaxed">{review.corrected}</p>
          </Card>
          {review.mistakes.map((m, i) => (
            <Card key={i} className="enter p-4" style={{ "--i": i + 1 } as React.CSSProperties}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <span className="text-bad line-through decoration-bad/60">{m.wrong}</span>
                <span className="hidden sm:inline text-muted">→</span>
                <span className="text-good font-medium">{m.right}</span>
              </div>
              <RichText text={m.why} className="mt-1 text-sm text-muted" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
