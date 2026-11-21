"use client";

import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";

export function UserMenu() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!session) return null;

  const email = session.user.email;
  if (session.user.is_anonymous || !email) {
    return (
      <Link
        href="/login"
        className="whitespace-nowrap px-2 sm:px-3 py-2 rounded-lg text-muted hover:text-ink hover:bg-surface-2"
      >
        Sign in
      </Link>
    );
  }

  async function signOut() {
    await getSupabase()?.auth.signOut();
    setOpen(false);
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account"
        className="grid place-items-center size-8 rounded-full bg-accent-soft text-accent text-sm font-semibold uppercase"
      >
        {email[0]}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-surface p-2 shadow-lg">
          <div className="px-3 py-2 text-sm text-muted truncate">{email}</div>
          <button onClick={signOut} className="w-full text-left rounded-lg px-3 py-2 text-sm hover:bg-surface-2">
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
