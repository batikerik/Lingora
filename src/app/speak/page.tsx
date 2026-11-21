import type { Metadata } from "next";
import { SpeakingApp } from "@/components/speaking-app";

export const metadata: Metadata = { title: "Speaking — Lingora" };

export default function SpeakPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">Speaking practice</h1>
      <p className="mt-2 text-muted max-w-2xl">
        Talk out loud with an AI partner. It speaks at your level, keeps the conversation going and gently repeats
        your ideas correctly. When you finish, you get a review of your mistakes in Russian.
      </p>
      <div className="mt-8">
        <SpeakingApp />
      </div>
    </div>
  );
}
