import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { Spinner } from "@/components/ui";
import { REQUIRE_SIGN_IN } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Sign in — Lingora" };

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto pt-4 sm:pt-10">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">Welcome to Lingora</h1>
      <p className="mt-2 text-muted">
        {REQUIRE_SIGN_IN
          ? "Sign in with your email. We will send you a link, no password needed. Lingora is invite-only for now."
          : "You can use Lingora without an account. Sign in only if you have an invited account and want the same progress on all your devices."}
      </p>
      <div className="mt-8">
        <Suspense fallback={<Spinner label="Loading…" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
