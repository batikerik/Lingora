export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Without Supabase settings the app runs without accounts and keeps progress in the browser. */
export const supabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

/**
 * true: only invited email accounts can use the site (everyone else is sent to /login).
 * false (default): every visitor gets an automatic guest account, so progress is still saved per person.
 */
export const REQUIRE_SIGN_IN = process.env.NEXT_PUBLIC_REQUIRE_SIGN_IN === "true";

/** Pages that are reachable without signing in when REQUIRE_SIGN_IN is on. */
export const PUBLIC_PATHS = ["/login", "/auth"];
