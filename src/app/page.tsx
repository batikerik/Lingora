import Link from "next/link";
import { CourseName } from "@/components/course-name";
import { CoursePicker } from "@/components/course-switcher";
import { LevelGrid } from "@/components/level-grid";
import { Reveal } from "@/components/reveal";
import { btn } from "@/components/ui";

const STEPS = [
  {
    title: "Learn the topic",
    text: "Every topic is explained in simple Russian with clear English examples and the mistakes people usually make.",
  },
  {
    title: "Take a fresh test",
    text: "The AI writes a new test every time: choose, fill in, translate and fix sentences.",
  },
  {
    title: "See every mistake",
    text: "Your answers are checked instantly. The exact mistake is highlighted and explained in Russian.",
  },
  {
    title: "Speak out loud",
    text: "Talk with a voice partner in real situations and get a review of your spoken English.",
  },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="relative pt-4 sm:pt-10 max-w-3xl">
        <div aria-hidden className="absolute -z-10 -top-16 -left-24 size-72 blob bg-accent" />
        <div
          aria-hidden
          className="absolute -z-10 top-10 left-64 size-64 blob"
          style={{ background: "oklch(0.75 0.13 200)", animationDelay: "-6s" }}
        />
        <div
          aria-hidden
          className="absolute -z-10 top-40 -left-6 size-56 blob"
          style={{ background: "oklch(0.75 0.14 330)", animationDelay: "-12s" }}
        />

        <p className="enter text-sm font-medium text-accent">English and Spanish from A0 to C2</p>
        <h1
          className="enter mt-3 font-display text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05]"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          Learn <CourseName />, one <span className="text-shine">clear step</span> at a time.
        </h1>
        <p className="enter mt-5 text-lg text-muted max-w-2xl leading-relaxed" style={{ "--i": 2 } as React.CSSProperties}>
          Pick your level, read a short lesson, then practise with tests the AI creates just for you. Every mistake is
          explained in Russian, so you always know why.
        </p>
        <div className="enter mt-8" style={{ "--i": 3 } as React.CSSProperties}>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">I want to learn</div>
          <CoursePicker />
        </div>
        <div className="enter mt-6 flex flex-wrap gap-3" style={{ "--i": 4 } as React.CSSProperties}>
          <Link href="/levels" className={btn.primary}>
            Choose your level
          </Link>
          <Link href="/practice" className={btn.secondary}>
            Daily practice
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <Reveal key={step.title} index={i}>
            <div className="lift h-full rounded-2xl bg-surface-2 p-5">
              <div className="grid place-items-center size-9 rounded-full bg-accent-soft font-display text-lg text-accent">
                {i + 1}
              </div>
              <div className="mt-3 font-semibold">{step.title}</div>
              <p className="mt-1 text-sm text-muted leading-relaxed">{step.text}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section>
        <Reveal>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">Levels</h2>
          <p className="mt-1 text-muted">Not sure where to start? Open a level and look at the topics.</p>
        </Reveal>
        <div className="mt-6">
          <LevelGrid />
        </div>
      </section>
    </div>
  );
}
