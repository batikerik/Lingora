"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getEmailLinkClient, getSupabase } from "@/lib/supabase/client";
import { Card, btn } from "./ui";

const input =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

function friendlyError(message: string) {
  // The invite-list trigger makes Supabase report a generic database error.
  if (/database error|invite list/i.test(message)) return "This email is not invited yet. Ask the owner to add it.";
  if (/rate limit|too many/i.test(message)) return "Too many emails were sent. Please wait a few minutes and try again.";
  if (/expired|invalid/i.test(message)) return "This code is wrong or has expired. Request a new email.";
  return message;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/";
  const supabase = getSupabase();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.get("error") === "link" ? "This link has expired. Request a new one." : "");

  if (!supabase) {
    return (
      <Card className="p-6">
        <p className="text-muted">Accounts are not set up yet, so progress is saved in this browser.</p>
        <Link href="/" className={`${btn.primary} mt-4`}>
          Go to Lingora
        </Link>
      </Card>
    );
  }

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const redirect = new URL("/auth/finish", window.location.origin);
    redirect.searchParams.set("next", next);
    const { error } = await getEmailLinkClient()!.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: redirect.toString() },
    });
    setBusy(false);
    if (error) setError(friendlyError(error.message));
    else setSent(true);
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase!.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: "email",
    });
    setBusy(false);
    if (error) {
      setError(friendlyError(error.message));
      return;
    }
    router.replace(next);
    router.refresh();
  }

  if (sent) {
    return (
      <Card className="p-6">
        <h2 className="font-semibold">Check your email</h2>
        <p className="mt-1 text-sm text-muted">
          We sent a sign-in link to <span className="text-ink font-medium">{email}</span>. Open it on any device. If
          the email has a code, you can type it here instead.
        </p>
        <form onSubmit={verifyCode} className="mt-5 space-y-3">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Code from the email"
            maxLength={10}
            className={`${input} tracking-widest`}
          />
          {error && <p className="text-sm text-bad">{error}</p>}
          <button disabled={busy || code.length < 6} className={`${btn.primary} w-full`}>
            {busy ? "Checking…" : "Sign in with code"}
          </button>
        </form>
        <button
          onClick={() => {
            setSent(false);
            setCode("");
            setError("");
          }}
          className="mt-4 text-sm text-muted hover:text-ink"
        >
          Use a different email
        </button>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={sendLink} className="space-y-3">
        <label className="block text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
          className={input}
        />
        {error && <p className="text-sm text-bad">{error}</p>}
        <button disabled={busy} className={`${btn.primary} w-full`}>
          {busy ? "Sending…" : "Send sign-in link"}
        </button>
      </form>
    </Card>
  );
}
