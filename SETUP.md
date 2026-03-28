# Society Handover — Setup Guide

## Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier is fine)

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for it to provision (~1 min)
3. Go to **Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Set environment variables

```bash
cp .env.local.example .env.local
# Fill in your Supabase URL and anon key
```

## 3. Run the database migration

Paste the contents of `supabase/migrations/0001_initial_schema.sql` into the **SQL Editor** in your Supabase dashboard and run it.

> **Tip:** You can also use the Supabase CLI:
> ```bash
> npx supabase login
> npx supabase link --project-ref <your-project-ref>
> npx supabase db push
> ```

## 4. (Optional) Disable email confirmation for local dev

In the Supabase dashboard go to **Authentication → Providers → Email** and toggle off "Confirm email". This lets you sign up without needing to click an email link. Re-enable it for production.

## 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

## 6. Verify the setup

1. Sign up with any email/password
2. Check **Authentication → Users** in Supabase — your user should appear
3. Check **Table Editor → profiles** — a row should have been auto-created via the trigger
4. You're in! Start by adding committee roles, then members, processes, and event types.

## (Optional) Generate TypeScript types

After running the migration, regenerate the types file to get full type safety:

```bash
npx supabase gen types typescript \
  --project-id <your-project-ref> \
  --schema public \
  > types/database.ts
```

## Project structure

```
app/
  (auth)/login        # Login page
  (auth)/signup       # Signup page
  (protected)/
    dashboard         # Overview
    society           # Society name & purpose
    roles             # Committee roles
    members           # Active members
    processes         # Recurring processes + instructions
    events            # Event types + per-role instructions
lib/supabase/         # Supabase client helpers
components/           # Shared UI components
supabase/migrations/  # Database schema SQL
types/database.ts     # TypeScript types (replace with generated)
```
