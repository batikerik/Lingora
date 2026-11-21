"use client";

import { ensureSession } from "@/lib/supabase/client";

export async function callAi<T>(path: string, body: unknown): Promise<{ data: T; demo: boolean }> {
  await ensureSession();
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ error: "The server returned an invalid response." }));
  if (!res.ok || "error" in json) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json;
}
