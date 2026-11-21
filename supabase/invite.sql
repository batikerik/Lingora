-- Add people who may sign up. Emails must be lowercase. Run in Supabase SQL Editor.
insert into public.allowed_emails (email, note) values
  ('your.email@example.com', 'me')
on conflict (email) do nothing;

-- See who is invited:
-- select * from public.allowed_emails;
