"use client";

import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { REQUIRE_SIGN_IN, SUPABASE_KEY, SUPABASE_URL, supabaseEnabled } from "./config";

let client: SupabaseClient | null = null;
let pendingSession: Promise<void> | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!supabaseEnabled) return null;
  if (!client) {
    client = createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
    // After signing out, the next ensureSession() creates a fresh guest.
    client.auth.onAuthStateChange((event) => event === "SIGNED_OUT" && (pendingSession = null));
  }
  return client;
}

/**
 * Makes sure this browser has a session before anything talks to the database or the AI.
 * In open mode a visitor without one gets an anonymous guest account, so their progress is saved per person.
 */
export function ensureSession(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase || REQUIRE_SIGN_IN) return Promise.resolve();
  pendingSession ??= supabase.auth.getSession().then(async ({ data }) => {
    if (data.session) return;
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      pendingSession = null;
      throw new Error(`Could not start a guest session: ${error.message}`);
    }
  });
  return pendingSession;
}

/**
 * Only for sending the sign-in email. The main client always uses PKCE, whose link works only in the browser
 * that asked for it. This one uses the implicit flow, so the link also works when it opens elsewhere
 * (e.g. Gmail on a phone). /auth/finish then hands the tokens to the main client.
 */
export function getEmailLinkClient(): SupabaseClient | null {
  if (!supabaseEnabled) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
