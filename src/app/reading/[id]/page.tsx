import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReadingView } from "@/components/reading-view";
import { Spinner } from "@/components/ui";
import { READINGS, getReading } from "@/lib/reading";

export function generateStaticParams() {
  return READINGS.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/reading/[id]">): Promise<Metadata> {
  const reading = getReading((await params).id);
  return { title: reading ? `${reading.title} — Lingora` : "Lingora" };
}

export default function ReadingTextPage({ params }: PageProps<"/reading/[id]">) {
  return (
    <Suspense fallback={<Spinner label="Loading…" />}>
      <ReadingContent params={params} />
    </Suspense>
  );
}

async function ReadingContent({ params }: { params: PageProps<"/reading/[id]">["params"] }) {
  const reading = getReading((await params).id);
  if (!reading) notFound();

  return (
    <div className="max-w-3xl">
      <Link href={`/reading?level=${reading.level.toLowerCase()}`} className="text-sm text-muted hover:text-ink">
        ← All {reading.level} texts
      </Link>
      <div className="mt-4">
        <ReadingView reading={reading} />
      </div>
    </div>
  );
}
