import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TopicView } from "@/components/topic-view";
import { Spinner } from "@/components/ui";
import { KIND_LABEL, TOPICS, getLevel, getTopic } from "@/lib/curriculum";
import { LANGUAGES } from "@/lib/languages";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[id]">): Promise<Metadata> {
  const topic = getTopic((await params).id);
  return { title: topic ? `${topic.title} — Lingora` : "Lingora" };
}

export default function TopicPage({ params }: PageProps<"/topics/[id]">) {
  return (
    <Suspense fallback={<Spinner label="Loading…" />}>
      <TopicContent params={params} />
    </Suspense>
  );
}

async function TopicContent({ params }: { params: PageProps<"/topics/[id]">["params"] }) {
  const topic = getTopic((await params).id);
  if (!topic) notFound();
  const level = getLevel(topic.level)!;

  return (
    <div className="max-w-3xl">
      <Link href={`/levels/${level.id.toLowerCase()}`} className="text-sm text-muted hover:text-ink">
        ← {level.id} {level.name}
      </Link>
      <p className="mt-4 text-sm font-medium text-accent">
        {LANGUAGES[topic.lang].name} · {level.id} · {KIND_LABEL[topic.kind]}
      </p>
      <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight">{topic.title}</h1>
      <p className="mt-2 text-muted">{topic.summary}</p>
      <div className="mt-8">
        <TopicView topic={topic} />
      </div>
    </div>
  );
}
