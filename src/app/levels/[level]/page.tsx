import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LevelView } from "@/components/level-view";
import { Spinner } from "@/components/ui";
import { LEVELS, getLevel } from "@/lib/curriculum";

export function generateStaticParams() {
  return LEVELS.map((l) => ({ level: l.id.toLowerCase() }));
}

export async function generateMetadata({ params }: PageProps<"/levels/[level]">): Promise<Metadata> {
  const level = getLevel((await params).level);
  return { title: level ? `${level.id} ${level.name} — Lingora` : "Lingora" };
}

export default function LevelPage({ params }: PageProps<"/levels/[level]">) {
  return (
    <Suspense fallback={<Spinner label="Loading…" />}>
      <LevelContent params={params} />
    </Suspense>
  );
}

async function LevelContent({ params }: { params: PageProps<"/levels/[level]">["params"] }) {
  const level = getLevel((await params).level);
  if (!level) notFound();
  return <LevelView levelId={level.id} />;
}
