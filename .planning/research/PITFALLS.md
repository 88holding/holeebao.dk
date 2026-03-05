# Pitfalls Research

**Domain:** Supabase + React form integration (first Supabase INSERT, anon user signup form)
**Researched:** 2026-03-05
**Confidence:** HIGH — pitfalls verified against official Supabase docs and confirmed by multiple community sources

---

## Critical Pitfalls

### Pitfall 1: RLS Enabled But No Policy — Insert Silently Appears to Succeed

**What goes wrong:**
You create the `run_club_signups` table, enable Row Level Security (required for anon-key access security), but don't add an INSERT policy. The `supabase.from('run_club_signups').insert(...)` call returns `{ data: null, error: null }` — no error, but nothing was written. The form appears to work, the user sees a success state, but the signup is lost.

**Why it happens:**
RLS is disabled by default on new tables. When you enable RLS without adding any policy, PostgreSQL blocks all access — but the Supabase JS client doesn't throw an error for a blocked insert; it returns null data with no error object. Developers see no red flags until they check the table and find it empty.

**How to avoid:**
After enabling RLS, add an explicit INSERT policy for the `anon` role:
```sql
create policy "Anyone can sign up"
on run_club_signups for insert
to anon
with check ( true );
```
Verify by checking Supabase dashboard Table Editor immediately after the first test submission. Do not trust the client-side success state alone — confirm the row appears in the table.

**Warning signs:**
- Form shows success but no rows appear in Supabase Table Editor
- `insert()` returns `{ data: null, error: null }` (null data with no error is the tell)
- Works when tested via SQL Editor (SQL Editor bypasses RLS — this masks the issue)

**Phase to address:**
Database schema setup phase — define the table AND both required policies before writing any React code.

---

### Pitfall 2: Missing SELECT Policy Causes Insert to Return Null Data

**What goes wrong:**
You add an INSERT policy for the anon role but no SELECT policy. The insert physically writes the row, but the Supabase client performs a SELECT after insert to return the created record. That SELECT is blocked by RLS, so `data` comes back as `[]` or `null` even though the insert succeeded. Code checking `if (!data)` will treat a successful insert as an error.

**Why it happens:**
The Supabase JS client's `.insert()` method defaults to `returning: 'representation'` — it tries to SELECT the newly inserted row. If RLS blocks that SELECT, the data is lost in transit even though the database write happened.

**How to avoid:**
Either add a SELECT policy alongside the INSERT policy:
```sql
create policy "Anon can read own submission"
on run_club_signups for select
to anon
using ( true );
```
Or, simpler for a headcount-only form: use `{ count: 'exact' }` option and check for the absence of error rather than presence of data. Success check should be `if (!error)` not `if (data)`.

**Warning signs:**
- Insert policy exists, data IS appearing in the table, but the React component treats it as a failure
- `data` is `null` or `[]` after insert with no `error`
- Confirmation screen never shows despite rows being created in the database

**Phase to address:**
Database setup phase — add SELECT policy alongside INSERT policy, OR establish the pattern of checking `!error` (not truthy `data`) in the form component.

---

### Pitfall 3: Supabase Client Crashes When Env Vars Missing in Production

**What goes wrong:**
The app works locally but throws a cryptic error in the Vercel production build because `VITE_SUPABASE_URL` and/or `VITE_SUPABASE_ANON_KEY` are undefined. The existing `src/lib/supabase.ts` passes `undefined` directly to `createClient()`, which either throws immediately or creates a broken client that fails at runtime with a non-obvious error.

**Why it happens:**
Vite only exposes variables prefixed with `VITE_` and only injects them at build time. If the Vercel project dashboard doesn't have the variables set (or they're set for the wrong environment — e.g., only "Preview" not "Production"), the production build bakes in `undefined`. The `.env` file in the repo is not the source of truth for Vercel builds.

**How to avoid:**
Before the first form deployment:
1. Verify both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in the Vercel dashboard under Settings > Environment Variables, with all three environment checkboxes ticked (Production, Preview, Development).
2. After the build, verify the Supabase URL appears in the bundled JS (search the `dist/` JS for your project subdomain).
3. Add a guard in `src/lib/supabase.ts` that throws a clear error in development if vars are missing rather than passing `undefined` silently.

Note: The existing CONCERNS.md already flags this as a known issue — the fix belongs in this milestone.

**Warning signs:**
- Form works locally but the submit button in production does nothing or shows a generic error
- Browser console shows `supabaseUrl is required` or similar error on page load
- Supabase client throws during component mount, not during submission

**Phase to address:**
Environment validation phase / pre-deployment checklist — verify Vercel env vars are set BEFORE deploying the form.

---

### Pitfall 4: Duplicate Submissions From Double-Clicks and Slow Networks

**What goes wrong:**
A user on a slow mobile connection clicks "Sign Up", sees no immediate feedback, and clicks again. Two identical rows are inserted. For a headcount form, this inflates the count. Because there's no authenticated user ID to deduplicate on, the database cannot easily detect or reject the duplicate.

**Why it happens:**
React forms have no built-in submission locking. Without disabling the submit button and setting a loading state immediately on the first click, the `onClick` or `onSubmit` handler fires multiple times before the async Supabase call resolves.

**How to avoid:**
Track an `isSubmitting` boolean in state. Set it to `true` before the `await supabase.from(...).insert(...)` call and reset it (to `false`) only in the `finally` block. Pass `disabled={isSubmitting}` to the submit button. Show a loading indicator so the user knows their click registered. For additional protection, add a `UNIQUE` constraint on the `email` column in the database — this makes the database reject a true duplicate regardless of client behavior.

```sql
alter table run_club_signups add constraint run_club_signups_email_key unique (email);
```

**Warning signs:**
- Supabase table shows duplicate email rows after testing
- Submit button remains clickable during the network request
- No visual change on the button between click and resolution

**Phase to address:**
Form component implementation phase — implement loading state and button disabling before the first form submission test.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip SELECT policy, just check `!error` after insert | Simpler database setup | Future queries (admin dashboard, email export) will silently return empty without a SELECT policy | Only if you add the SELECT policy before any read queries are needed |
| No email uniqueness constraint | Simpler table, no error to handle in React | Duplicate signups inflate headcount, impossible to deduplicate after the fact | Never — add the UNIQUE constraint from the start |
| RLS disabled entirely (no policies) | Easiest setup, no policy debugging | Entire `run_club_signups` table exposed to the public internet via the anon key; anyone can read all signup data | Never — always enable RLS and write explicit policies |
| Validate only on the client | Faster to implement | Supabase insert accepts any payload; invalid or malformed data reaches the database | Only as a first layer — database-level constraints are the real guard |

---

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Supabase anon key in Vite | Assume `.env` file covers all environments | Set vars in Vercel dashboard for all three environments (Production, Preview, Development) |
| Supabase `.insert()` success check | Check `if (data)` to confirm success | Check `if (!error)` — data can be null on a successful insert if SELECT policy is missing |
| Supabase RLS for unauthenticated insert | Test in SQL Editor (bypasses RLS) | Test from the browser via the anon key client — SQL Editor runs as superuser |
| Supabase error object | Assume JS exceptions on failure | Supabase JS returns `{ data, error }` — errors are in the `error` field, not thrown as exceptions |
| Email uniqueness constraint violation | Let it bubble as a 500-like error | Catch `error.code === '23505'` (PostgreSQL unique violation) and show a friendly "already signed up" message |

---

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| No index on email column with uniqueness lookups | Slow duplicate checks as table grows | Add a `UNIQUE` constraint (creates index automatically) | Irrelevant for a single event with <1000 signups, but free to add now |
| Importing the Supabase client in every component directly | Works fine, but creates multiple client instances if `createClient` is called more than once | Import the singleton from `src/lib/supabase.ts` — never call `createClient()` more than once | At scale, multiple client instances can cause auth session conflicts |

---

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| RLS disabled on `run_club_signups` table | Anyone with the anon key (visible in browser) can `SELECT *` and read all names, emails, and phone numbers of everyone who signed up | Enable RLS; add SELECT policy only if you need client-side reads, otherwise omit it so only server-side access (service role) can read the data |
| Phone number stored without considering GDPR/data minimisation | Collecting phone creates legal obligation to protect and eventually delete it | If phone is only for rough headcount, consider dropping it — name + email is sufficient; if kept, document retention policy |
| No rate limiting on form endpoint | Bot or script submits thousands of fake signups, inflating headcount and filling database | Supabase has default rate limits on the anon key; for a small community event this is acceptable, but consider adding a simple honeypot field |
| Service role key used in client code | Full admin access to database exposed in browser | Only use the anon key in `src/lib/supabase.ts` — never the service role key in any frontend file |

---

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No loading state after form submit | User clicks again (duplicate submission), thinks form is broken | Disable button immediately on click, show spinner or "Signing up..." text |
| Generic error message on duplicate email | User doesn't know they already signed up; tries to submit again | Detect `error.code === '23505'` and show "You're already signed up!" |
| Clearing the form on error | User loses their typed data and has to retype after a network failure | Only clear the form on success — preserve field values on error so the user can retry |
| No success confirmation that persists | User submits, sees a flash of "success", navigates away and isn't sure if it worked | Show a persistent success state that replaces the form (not a toast that disappears); don't restore the form after success |
| Form accessible from navigation but no scroll-to-form anchor | User clicks "Sign Up" in nav but has to manually scroll to find the form | Route the community page so the form section has an anchor; consider auto-scrolling to the form on arrival |
| Phone field keyboard type not set | Mobile users get alphabetic keyboard for phone number field | Use `<input type="tel">` for the phone field to trigger numeric keyboard on mobile |

---

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **RLS policies:** Table has `alter table ... enable row level security` AND a policy exists — verify both in Supabase dashboard Table Editor > Policies tab
- [ ] **Production env vars:** Form works locally AND submits successfully on the Vercel preview/production URL — don't ship until tested on the deployed URL
- [ ] **Duplicate prevention:** Submit button is disabled after first click AND email UNIQUE constraint is on the table
- [ ] **Error handling:** Form shows a user-friendly message for network errors, duplicate emails, and validation failures — not just a success path
- [ ] **Confirmation state:** Success message is visible without the user having to scroll — confirm on the smallest mobile viewport
- [ ] **Phone field type:** `<input type="tel">` is used, not `type="text"`, for the phone number field
- [ ] **Data in Supabase:** After submitting the form, open Supabase Table Editor and confirm the row exists — do not trust the React success state alone as the only verification

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| RLS blocks all inserts (empty table, no errors) | LOW | Add INSERT policy `to anon with check (true)` in Supabase dashboard; no code changes needed |
| Duplicate rows already in table | LOW | Export table to CSV, deduplicate by email, re-import; add UNIQUE constraint to prevent recurrence |
| Env vars missing in production | LOW | Add vars to Vercel dashboard, trigger a redeployment; no code changes needed |
| Supabase credentials committed to git | HIGH | Already flagged in CONCERNS.md — rotate keys in Supabase dashboard immediately; existing key is compromised regardless of git history cleanup |
| User data collected without phone needed | MEDIUM | Drop the phone column (requires migration + form update), communicate data deletion to any existing signups if GDPR applies |

---

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| RLS enabled but no policy (silent insert failure) | Database setup — create table AND policies together | Check Supabase Table Editor Policies tab before writing React code |
| Missing SELECT policy causes null data return | Database setup — add SELECT policy or establish `!error` check pattern | Test insert from browser devtools; confirm row appears in table |
| Missing env vars in production | Pre-deployment checklist — verify Vercel dashboard vars | Submit form on deployed Vercel URL (not just localhost) |
| Duplicate submissions | Form component implementation — isSubmitting state + disabled button | Click submit button rapidly in devtools; check table for duplicate rows |
| Anon key exposes signup data via SELECT | Database setup — RLS SELECT policy intentionally omitted OR restricted | Attempt `SELECT * FROM run_club_signups` using anon key from browser; should return empty or error |
| Phone field UX on mobile | Form component implementation — `type="tel"` | Test form on a physical mobile device or Chrome DevTools mobile emulation |
| Success state persists after submission | Form component implementation — replace form with confirmation on success | Submit form; verify the form fields do not reappear |

---

## Sources

- [Row Level Security | Supabase Docs](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [RLS Simplified | Supabase Troubleshooting](https://supabase.com/docs/guides/troubleshooting/rls-simplified-BJTcS8)
- [Unable to insert with RLS enabled | Supabase Discussion #1548](https://github.com/orgs/supabase/discussions/1548)
- [Securing your API | Supabase Docs](https://supabase.com/docs/guides/api/securing-your-api)
- [Performance and Security Advisors | Supabase Docs](https://supabase.com/docs/guides/database/database-advisors?lint=0013_rls_disabled_in_public)
- [How to Prevent Double Form Submissions | OpenReplay](https://blog.openreplay.com/prevent-double-form-submissions/)
- [Handling Environment Variables in Vite with React and Supabase | Medium](https://medium.com/@focusgid/handling-environment-variables-in-vite-with-react-and-supabase-eaa4b3c9a0a4)
- [Supabase unique constraint guide | Restack](https://www.restack.io/docs/supabase-knowledge-supabase-unique-constraint-guide)
- [Login & Signup UX Best Practices 2025 | Authgear](https://www.authgear.com/post/login-signup-ux-guide)
- Existing codebase audit: `/Users/vincent/holeebao/.planning/codebase/CONCERNS.md` (known issues with env var handling and Supabase client)

---
*Pitfalls research for: Supabase React form integration — Holee Bao Run Club signup*
*Researched: 2026-03-05*
