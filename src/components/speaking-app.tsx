"use client";

import { useEffect, useRef, useState } from "react";
import { callAi } from "@/lib/api";
import { useCourse } from "@/lib/course";
import { LANGUAGES, type Lang } from "@/lib/languages";
import { LEVELS, type LevelId } from "@/lib/curriculum";
import { addXp, saveSpeakingSession } from "@/lib/progress";
import { MAX_SESSION_SECONDS, SCENARIOS, getScenario, type ScenarioId, type Turn } from "@/lib/speaking";
import type { SpeakingReview } from "@/lib/types";
import { useLiveConversation } from "@/lib/use-live-conversation";
import { Card, LevelBadge, Spinner, btn } from "./ui";

const VOICES = [
  { id: "Kore", label: "Female voice" },
  { id: "Puck", label: "Male voice" },
];
const PREFS_KEY = "lingora:speaking";

function loadPrefs(): { level: LevelId; voice: string } {
  try {
    return { level: "A1", voice: "Kore", ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { level: "A1", voice: "Kore" };
  }
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function SpeakingApp() {
  const live = useLiveConversation();
  const course = useCourse();
  // The language of the conversation in progress, fixed when it starts.
  const [sessionLang, setSessionLang] = useState<Lang>("en");
  const [level, setLevel] = useState<LevelId>("A1");
  const [voice, setVoice] = useState("Kore");
  const [scenario, setScenario] = useState<ScenarioId>("free");

  useEffect(() => {
    const prefs = loadPrefs();
    // Restores the last choice once on the client; localStorage is not available during prerender.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLevel(prefs.level);
    setVoice(prefs.voice);
  }, []);

  function start() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ level, voice }));
    } catch {
      // Preferences are a convenience only.
    }
    setSessionLang(course);
    live.start({ level, scenario, voice, lang: course });
  }

  if (live.status === "idle" || (live.status === "error" && !live.turns.length)) {
    return (
      <Setup
        level={level}
        setLevel={setLevel}
        voice={voice}
        setVoice={setVoice}
        scenario={scenario}
        setScenario={setScenario}
        onStart={start}
        error={live.error}
        lang={course}
      />
    );
  }

  if (live.status === "connecting" || live.status === "live") {
    return <LiveView live={live} level={level} scenario={scenario} />;
  }

  return (
    <ReviewView
      key={live.turns.length}
      lang={sessionLang}
      level={level}
      scenario={scenario}
      turns={live.turns}
      seconds={live.seconds}
      error={live.status === "error" ? live.error : ""}
      onAgain={start}
      onNew={live.reset}
    />
  );
}

function Setup(props: {
  level: LevelId;
  setLevel: (l: LevelId) => void;
  voice: string;
  setVoice: (v: string) => void;
  scenario: ScenarioId;
  setScenario: (s: ScenarioId) => void;
  onStart: () => void;
  error: string;
  lang: Lang;
}) {
  return (
    <div className="space-y-8">
      <div className="enter-fade rounded-xl bg-accent-soft px-4 py-3 text-sm" key={props.lang}>
        You will talk in <span className="font-semibold text-accent">{LANGUAGES[props.lang].name}</span>
        {props.lang === "es" ? " (Spain; the partner also understands Argentine vos)" : ""}. Switch the language with
        EN / ES at the top.
      </div>
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Your level</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              onClick={() => props.setLevel(l.id)}
              className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                props.level === l.id ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface hover:bg-surface-2"
              }`}
            >
              <span className="font-semibold">{l.id}</span> <span className="text-muted">{l.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Situation</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => props.setScenario(s.id)}
              style={{ "--i": i } as React.CSSProperties}
              className={`enter lift rounded-xl border p-4 text-left ${
                props.scenario === s.id ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent/50"
              }`}
            >
              <div className={`font-medium ${props.scenario === s.id ? "text-accent" : ""}`}>{s.title}</div>
              <div className="mt-0.5 text-sm text-muted">{s.description}</div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Voice</h2>
        <div className="mt-3 inline-flex rounded-xl bg-surface-2 p-1">
          {VOICES.map((v) => (
            <button
              key={v.id}
              onClick={() => props.setVoice(v.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                props.voice === v.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </section>

      {props.error && <p className="text-bad text-sm">{props.error}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <button onClick={props.onStart} className={btn.primary}>
          Start talking
        </button>
        <span className="text-sm text-muted">Headphones work best. Up to {MAX_SESSION_SECONDS / 60} minutes.</span>
      </div>
    </div>
  );
}

function LiveView({
  live,
  level,
  scenario,
}: {
  live: ReturnType<typeof useLiveConversation>;
  level: LevelId;
  scenario: ScenarioId;
}) {
  const orb = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const { levels, status, turns } = live;

  // Animates the orb from the live audio levels without re-rendering React every frame.
  useEffect(() => {
    let frame = 0;
    let smooth = 0;
    const tick = () => {
      const { mic, ai } = levels();
      const value = Math.max(mic, ai * 1.5);
      smooth = smooth * 0.8 + value * 0.2;
      if (orb.current) {
        orb.current.style.transform = `scale(${1 + Math.min(smooth, 1) * 0.35})`;
      }
      if (stage.current) {
        stage.current.dataset.speaker = ai > 0.02 ? "ai" : "user";
        stage.current.style.setProperty("--lvl", String(Math.min(1, 0.2 + smooth * 3)));
      }
      if (label.current && status === "live") {
        label.current.textContent = ai > 0.02 ? "Lingora is speaking…" : live.muted ? "Microphone is off" : "Listening, just speak";
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [levels, status, live.muted]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns]);

  const title = getScenario(scenario)?.title;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <LevelBadge level={level} />
          <div>
            <div className="font-semibold">{title}</div>
            <div className="text-sm text-muted tabular-nums">
              {clock(live.seconds)} / {clock(MAX_SESSION_SECONDS)}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={live.toggleMute} disabled={status !== "live" || !!live.micError} className={btn.secondary}>
            {live.muted ? "Unmute" : "Mute"}
          </button>
          <button onClick={live.end} className={btn.primary}>
            End
          </button>
        </div>
      </div>

      <Card className="py-10 flex flex-col items-center gap-6">
        <div ref={stage} data-speaker="ai" className="group relative grid place-items-center size-44">
          {/* Rings ripple out faster and brighter the louder the current speaker is. */}
          <div
            aria-hidden
            className="absolute inset-0 text-accent group-data-[speaker=user]:text-good transition-opacity"
            style={{ opacity: "var(--lvl, 0.2)" }}
          >
            {status === "live" &&
              [0, 0.7, 1.4].map((d) => <span key={d} className="ripple" style={{ animationDelay: `${d}s` }} />)}
          </div>
          <div
            ref={orb}
            className="absolute inset-6 rounded-full transition-[background] duration-500 shadow-[0_0_70px_-8px] shadow-accent group-data-[speaker=user]:shadow-good bg-[radial-gradient(circle_at_30%_30%,oklch(0.85_0.1_290),var(--accent)_60%,oklch(0.45_0.2_285))] group-data-[speaker=user]:bg-[radial-gradient(circle_at_30%_30%,oklch(0.9_0.08_160),var(--good)_60%,oklch(0.45_0.12_165))]"
          />
          {status === "connecting" && (
            <div className="absolute inset-3 rounded-full border-2 border-line border-t-accent animate-spin" />
          )}
        </div>
        <span ref={label} className="text-muted">
          {status === "connecting" ? "Connecting…" : "Listening, just speak"}
        </span>
        {live.micError && <p className="text-sm text-warn text-center max-w-sm px-4">{live.micError}</p>}
      </Card>

      <div className="space-y-3">
        {turns.map((t, i) => (
          <div key={i} className={`enter flex ${t.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed ${
                t.role === "user" ? "bg-accent text-accent-ink rounded-br-md" : "bg-surface border border-line rounded-bl-md"
              }`}
            >
              {t.text}
            </div>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          live.sendText(text);
          setText("");
        }}
        className="flex gap-2"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={status !== "live"}
          placeholder="Or type your answer in English"
          className="flex-1 min-w-0 rounded-xl border border-line bg-surface px-4 py-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
        <button disabled={status !== "live" || !text.trim()} className={btn.secondary}>
          Send
        </button>
      </form>
    </div>
  );
}

function ReviewView(props: {
  lang: Lang;
  level: LevelId;
  scenario: ScenarioId;
  turns: Turn[];
  seconds: number;
  error: string;
  onAgain: () => void;
  onNew: () => void;
}) {
  const { lang, level, scenario, turns, seconds } = props;
  const spoke = turns.some((t) => t.role === "user" && t.text.trim());
  const [review, setReview] = useState<SpeakingReview | null>(null);
  const [loading, setLoading] = useState(spoke);
  const [error, setError] = useState("");
  const saved = useRef(false);
  const xpGiven = useRef(false);

  useEffect(() => {
    if (!spoke) return;
    // English sessions keep the plain scenario id so older rows stay comparable.
    const savedScenario = lang === "en" ? scenario : `${lang}:${scenario}`;
    // A real conversation is worth a good chunk of XP: 15, plus 5 per full minute, up to 40.
    if (!xpGiven.current) {
      xpGiven.current = true;
      addXp(lang, Math.min(40, 15 + Math.floor(seconds / 60) * 5));
    }
    callAi<SpeakingReview>("/api/speaking-review", { level, scenario, turns, lang }).then(
      (res) => {
        setReview(res.data);
        setLoading(false);
        if (!saved.current) {
          saved.current = true;
          saveSpeakingSession({ level, scenario: savedScenario, durationSec: seconds, turns, review: res.data });
        }
      },
      (e) => {
        setError(e instanceof Error ? e.message : "Could not review the conversation.");
        setLoading(false);
        if (!saved.current) {
          saved.current = true;
          saveSpeakingSession({ level, scenario: savedScenario, durationSec: seconds, turns, review: null });
        }
      },
    );
  }, [spoke, lang, level, scenario, turns, seconds]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Conversation review</h2>
        <p className="text-muted text-sm">
          {getScenario(scenario)?.title} · {level} · {clock(seconds)}
        </p>
      </div>

      {props.error && <p className="text-warn text-sm">The conversation stopped early: {props.error}</p>}

      {!spoke && (
        <Card className="p-6">
          <p className="text-muted">You didn&apos;t say anything this time, so there is nothing to review.</p>
        </Card>
      )}

      {loading && <Spinner label="Reviewing your English…" hint="This usually takes 10–20 seconds." />}
      {error && <p className="text-bad text-sm">{error}</p>}

      {review && (
        <>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["Grammar", review.scores.grammar],
                ["Vocabulary", review.scores.vocabulary],
                ["Communication", review.scores.communication],
              ] as const
            ).map(([name, score], i) => (
              <Card key={name} className="pop p-4" style={{ animationDelay: `${i * 120}ms` }}>
                <div className="font-display text-3xl font-semibold">
                  {score}
                  <span className="text-base text-muted">/10</span>
                </div>
                <div className="text-sm text-muted">{name}</div>
              </Card>
            ))}
          </div>

          <Card className="p-5 sm:p-6">
            <p className="leading-relaxed">{review.summary}</p>
            {review.strengths.length > 0 && (
              <ul className="mt-4 space-y-2">
                {review.strengths.map((s, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="mt-1.5 size-1.5 rounded-full bg-good shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {review.corrections.length > 0 && (
            <section>
              <h3 className="font-display text-xl font-semibold">What to say better</h3>
              <div className="mt-3 space-y-2">
                {review.corrections.map((c, i) => (
                  <Card key={i} className="p-4">
                    <div className="text-bad line-through decoration-bad/60">{c.said}</div>
                    <div className="text-good font-medium">{c.better}</div>
                    <p className="mt-2 text-sm text-muted">{c.why}</p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {review.phrases.length > 0 && (
            <section>
              <h3 className="font-display text-xl font-semibold">Useful phrases</h3>
              <ul className="mt-3 space-y-2">
                {review.phrases.map((p, i) => (
                  <li key={i} className="rounded-xl bg-surface-2 px-4 py-3">
                    <div className="font-medium">{p.en}</div>
                    <div className="text-sm text-muted">{p.ru}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {turns.length > 0 && (
        <details className="rounded-xl border border-line bg-surface p-4">
          <summary className="cursor-pointer text-sm font-medium">Full transcript</summary>
          <div className="mt-3 space-y-2 text-sm">
            {turns.map((t, i) => (
              <p key={i}>
                <span className="font-semibold">{t.role === "user" ? "You" : "Lingora"}:</span> {t.text}
              </p>
            ))}
          </div>
        </details>
      )}

      <div className="flex flex-wrap gap-3">
        <button onClick={props.onAgain} className={btn.primary}>
          Talk again
        </button>
        <button onClick={props.onNew} className={btn.secondary}>
          Choose another situation
        </button>
      </div>
    </div>
  );
}
