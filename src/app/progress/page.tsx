import type { Metadata } from "next";
import Link from "next/link";
import { CourseName } from "@/components/course-name";
import { ProgressView } from "@/components/progress-view";
import { supabaseEnabled } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Progress — Lingora" };

export default function ProgressPage() {
  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
        Your <CourseName /> progress
      </h1>
      <p className="mt-2 text-muted">
        {supabaseEnabled ? (
          <>
            Saved automatically for you.{" "}
            <Link href="/login" className="text-accent hover:underline">
              Sign in
            </Link>{" "}
            with an invited account to keep the same progress on all your devices.
          </>
        ) : (
          "Saved in this browser. Set up accounts to sync it across devices."
        )}
      </p>
      <div className="mt-8">
        <ProgressView />
      </div>
    </div>
  );
}
