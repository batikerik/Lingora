# Lingora

An English learning platform from A0 to C2. The interface is in English; lessons, rules and feedback on mistakes are in Russian.

## What works now

- 7 levels (A0–C2) and about 100 topics in grammar, vocabulary and skills
- AI lessons: an explanation in simple Russian, examples with translations, typical mistakes
- AI tests: a new set of 8 questions every time (choose, fill in, translate, fix the mistake)
- Answer checking: the wrong fragment is highlighted and the rule is explained in Russian
- The next test focuses on your recent mistakes
- Progress page: mastered topics, scores, topics worth reviewing

- Speaking practice: a real-time voice conversation with Gemini Live in 8 situations, tuned to your level, with a review in Russian afterwards (scores, corrections, useful phrases). You can also type replies.

## Run locally

```
npm install
npm run dev
```

Without an `ANTHROPIC_API_KEY` the site runs in demo mode with placeholder lessons and tests.

## Connect Claude

Lessons, tests, practice, reading and written/spoken reviews use Claude Sonnet 5.5 (`claude-sonnet-5-5`, change with `CLAUDE_MODEL`).

1. Create a key at https://console.anthropic.com
2. Copy `.env.example` to `.env.local` and paste the key into `ANTHROPIC_API_KEY`
3. Restart `npm run dev`

Speaking practice (real-time voice) still uses Gemini Live, so it also needs `GEMINI_API_KEY` from https://aistudio.google.com/apikey.

The key is used only on the server (`src/app/api/*`) and never reaches the browser.
On Vercel, add the same variable under Project Settings → Environment Variables.

## Accounts (Supabase)

By default nobody has to sign in: every visitor automatically gets an anonymous guest account (Supabase anonymous sign-ins), so progress, tests and conversations are still saved per person, tied to that browser. Invited people can also sign in by email link to keep the same progress on all devices.

To make the site invite-only again, set `NEXT_PUBLIC_REQUIRE_SIGN_IN=true` (locally in `.env.local`, on Vercel in Environment Variables) and redeploy.

1. Create a project at https://supabase.com
2. Run `powershell -ExecutionPolicy Bypass -File scripts\setup-supabase.ps1` and paste the Project URL and publishable key
3. In SQL Editor run `supabase/schema.sql`, then `supabase/invite.sql` with the emails you want to invite
4. Authentication → URL Configuration: Site URL `http://localhost:3300`, Redirect URLs `http://localhost:3300/**` (add the Vercel address later)
5. Optional: Authentication → Emails → Magic Link, add `{{ .Token }}` to the template so the email also has a code
6. Restart `npm run dev`

AI requests have daily limits: 40 per person and 400 for the whole site (`use_ai_quota` in `supabase/schema.sql`). To change them, edit the numbers there and run the file again in SQL Editor.

To invite someone later, add their email to the `allowed_emails` table. Progress made in the browser before signing in is moved to the account automatically.

## Structure

- `src/lib/curriculum.ts` — levels and topics
- `src/lib/ai/` — Claude client, prompts, demo fallback. To switch AI providers, replace `claude.ts`
- `src/app/api/live-token` — one-time Live API token locked to the conversation's instruction (model: `GEMINI_LIVE_MODEL`, default `gemini-3.8-live`)
- `src/lib/audio.ts`, `src/lib/use-live-conversation.ts`, `src/components/speaking-app.tsx` — microphone, playback and the Speaking page
- `src/lib/progress.ts` — progress storage (Supabase when configured, localStorage otherwise)
- `src/lib/supabase/`, `src/proxy.ts` — Supabase clients, session refresh and the sign-in gate
- `supabase/` — database schema and invite list
- `src/app/api/` — lesson, test and check endpoints
- `src/components/` — UI
