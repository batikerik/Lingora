"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { Card, Spinner, btn } from "./ui";

// The email link lands here. Implicit-flow links carry the tokens in the URL fragment; older PKCE links
// carry ?code=, which the Supabase client exchanges by itself when opened in the same browser.
export function FinishSignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const [failed, setFailed] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    const raw = params.get("next") ?? "/";
    const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
    const done = () => {
      if (finished.current) return;
      finished.current = true;
      router.replace(next);
      router.refresh();
    };

    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (access_token && refresh_token) {
      supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => (error ? setFailed(true) : done()));
      return;
    }
    if (hash.get("error")) {
      Promise.resolve().then(() => setFailed(true));
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((_event, session) => session && done());
    supabase.auth.getSession().then(({ data: s }) => s.session && done());
    const timer = setTimeout(() => setFailed(true), 8000);
    return () => {
      data.subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, [params, router]);

  if (!failed) return <Spinner label="Signing you in…" />;

  return (
    <Card className="p-6 max-w-md mx-auto">
      <p>This sign-in link has expired or was already used.</p>
      <Link href="/login" className={`${btn.primary} mt-4`}>
        Get a new link
      </Link>
    </Card>
  );
}
