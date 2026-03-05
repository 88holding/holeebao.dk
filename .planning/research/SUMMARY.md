# Project Research Summary

**Project:** Holee Bao — Run Club Community Page
**Domain:** Community event signup — React SPA with Supabase backend
**Researched:** 2026-03-05
**Confidence:** HIGH

## Executive Summary

This milestone adds a `/community` page to the existing Holee Bao React SPA with a run club signup form backed by Supabase. The project is well-scoped: three form fields (name, email, phone), a single database table, and zero new infrastructure beyond what's already deployed. All required dependencies — React 18, Tailwind CSS, Framer Motion, and the Supabase JS client — are already installed. The recommended approach is intentionally minimal: `useState`-controlled form, a custom `useRunClubSignup` hook for async submission logic, direct Supabase insert via the existing anon-key client, and inline success/error states. No new libraries, no email confirmation, no auth. The new page mirrors existing page patterns (`AboutPage.tsx`) exactly and requires updating only two existing files (router and navigation).

The biggest risk in this domain is invisible failure. Supabase returns `{ data: null, error: null }` when RLS blocks an insert without a policy — the form appears to succeed, the user sees a confirmation, but no row was written. A second variant of this failure occurs when the form checks `if (data)` instead of `if (!error)` to detect success: a missing SELECT policy causes `data` to be null even after a successful write. Both of these are silent and only detectable by checking the Supabase Table Editor directly after a test submission. The database schema — table, RLS policy, and UNIQUE email constraint — must be created and verified before any React code is written or deployed.

A secondary risk is the production environment: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` must be set in the Vercel dashboard (not just `.env`) before the form can function in deployment. This is a known gap documented in the existing `CONCERNS.md`. The fix is operational, not code — set the vars in Vercel, trigger a redeploy, and verify by submitting the form on the live URL before considering the milestone done.

## Key Findings

### Recommended Stack

No new packages are required. The entire milestone builds on what is already installed: React 18.3.1 for component state management, `@supabase/supabase-js` ^2.98.0 for the database insert, and Tailwind CSS with the existing Holee Bao brand theme for styling. The Supabase client is already initialized at `src/lib/supabase.ts` using the anon key — this is the correct client for unauthenticated public inserts.

The temptation to add `react-hook-form` and `zod` should be resisted. These libraries earn their weight on forms with 10+ fields, dynamic arrays, or complex cross-field validation. A 3-field form with a single submission pattern is the canonical use case for `useState` + a simple async handler. Adding RHF here would add ~25KB and an abstraction layer for zero practical benefit.

**Core technologies:**
- React 18.3.1: Component and local state management — already in project, `useState` sufficient for 3-field form
- @supabase/supabase-js ^2.98.0: Database insert — already configured, anon key supports INSERT with the right RLS policy
- Tailwind CSS ^3.4.18: Form styling — already in project with Holee Bao brand theme, no additions needed
- Framer Motion: Page entrance animation — already in project, follow existing `whileInView` patterns from other pages

### Expected Features

Research confirms users have high expectations for form reliability and feedback even on simple forms. The form must ship with loading, success, and error states as a complete unit — these are not enhancements, they are the baseline.

**Must have (table stakes):**
- Visible run club info above the form (date, time, location) — users won't sign up for something vague
- Name, email, phone fields with client-side validation — minimum viable data collection
- Submit button with loading state (disabled + visual indicator) — prevents duplicate submissions, signals progress
- Persistent inline success confirmation replacing the form — users need unambiguous feedback that it worked
- Inline error state with retry (form preserved on failure) — network errors happen; silent failure is the worst outcome
- Mobile-responsive single-column layout — 64%+ of traffic is mobile

**Should have (differentiators):**
- On-brand success message with Holee Bao personality — copy-only effort, high brand value
- Run club intro section with "why join" framing — low effort, meaningfully improves conversion
- Framer Motion entrance animation — site already uses heavy animation; a static page would feel jarring
- Attendee count ("N people signed up") — adds social proof; requires one COUNT query; can be deferred until there are enough signups to matter

**Defer (v2+):**
- Email confirmation — requires email infrastructure (Resend/SendGrid), CAN-SPAM compliance; out of scope
- RSVP editing / cancellation — requires token-based auth or accounts; massive scope increase for no v1 value
- Multiple event management — only relevant if run club becomes a recurring calendar
- Admin dashboard — Supabase dashboard is sufficient for organizer headcount needs

### Architecture Approach

The architecture follows the existing patterns of the codebase precisely. `CommunityPage.tsx` is a thin page shell that composes sections and handles scroll setup, exactly like `AboutPage.tsx`. Supabase submission logic lives in a dedicated `useRunClubSignup` hook rather than inside JSX — this keeps the form component declarative and makes the data layer independently readable. The form component owns its field state locally; the hook owns submission state (`idle | loading | success | error`). All state is local; no global store is touched. Only two existing files need modification: `AppRouter.tsx` (one route) and `Navigation.tsx` (one link in the `links` array).

**Major components:**
1. `CommunityPage` (`src/pages/CommunityPage.tsx`) — page shell, scroll setup, Footer, composes child sections
2. `RunClubSignupForm` (`src/components/community/RunClubSignupForm.tsx`) — controlled form UI, field state, delegates submission to hook
3. `useRunClubSignup` (`src/hooks/useRunClubSignup.ts`) — all Supabase logic, status state machine, error message mapping
4. Supabase `run_club_signups` table — persists signups; requires RLS, INSERT policy, UNIQUE email index

### Critical Pitfalls

1. **RLS enabled with no INSERT policy causes silent insert failure** — the client returns `{ data: null, error: null }` with no row written. Prevention: create the INSERT policy for the `anon` role immediately after enabling RLS, before writing any React code. Verification: check the Supabase Table Editor after the first test submit — do not trust client-side success state alone.

2. **Success check on `data` instead of `!error` causes false failure on valid inserts** — when no SELECT policy exists, `data` is null even after a successful write. Prevention: always check `if (!error)` to determine success, never `if (data)`.

3. **Missing Vercel env vars cause silent failure in production** — `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` must be set in the Vercel dashboard for Production, Preview, and Development environments. Prevention: verify both vars are set and trigger a redeploy before testing the deployed form. This is a known gap in `CONCERNS.md`.

4. **Duplicate submissions from double-clicks on slow connections** — without an `isSubmitting` gate, users clicking twice create duplicate rows. Prevention: set button `disabled={isSubmitting}` immediately on first click, show a loading indicator, AND add a `UNIQUE` constraint on the `email` column as a database-level backstop.

5. **Raw Supabase error messages exposed in UI** — messages like "duplicate key value violates unique constraint" are user-hostile and leak implementation details. Prevention: catch `error.code === '23505'` in the hook and map it to "You're already signed up!" — map other codes to a generic retry message.

## Implications for Roadmap

Based on the dependency chain in the architecture research, this milestone has a natural three-phase structure. Database setup must precede any code because the code has nothing to call without the table. The data layer hook comes before the form UI because the form depends on it. The page shell and routing come last because they wrap the form.

### Phase 1: Database Setup
**Rationale:** The Supabase table, RLS configuration, and UNIQUE constraint are hard prerequisites. No React code can be tested end-to-end without them. Doing this first also forces early confrontation of the most critical pitfall (RLS silent failure) before any UI is built.
**Delivers:** A working Supabase table that accepts inserts from the anon key and rejects duplicates by email.
**Addresses:** Foundation for all P1 features (form persistence, headcount)
**Avoids:** Silent RLS insert failure (Pitfall 1), duplicate row accumulation (Pitfall 4)
**Verification:** Confirm INSERT works via the Supabase API (not SQL Editor, which bypasses RLS); confirm row appears in Table Editor.

### Phase 2: Data Layer Hook
**Rationale:** Isolating Supabase logic in `useRunClubSignup` before building the form keeps concerns separate. The hook can be exercised before any UI exists, which catches Pitfall 2 (null data on success) early.
**Delivers:** `useRunClubSignup` returning `{ status, errorMessage, submit }` with correct handling of loading, success, duplicate email, and generic error states.
**Uses:** `src/lib/supabase.ts` (existing, unchanged)
**Implements:** Custom hook pattern; `!error` success check; `error.code === '23505'` friendly message mapping
**Avoids:** Raw error messages in UI (Pitfall 5), false failure on valid insert (Pitfall 2)

### Phase 3: Community Page and Form UI
**Rationale:** With the database live and the hook complete, the UI components are straightforward to assemble. This phase delivers the user-visible feature end to end.
**Delivers:** `/community` route with run club intro section, signup form (all states: idle, loading, success, error), mobile-responsive layout, and Framer Motion entrance animation consistent with the rest of the site.
**Addresses:** All P1 table-stakes features; P2 animation and on-brand success message
**Avoids:** Missing loading state (duplicate submissions, Pitfall 4); form cleared on error (UX pitfall); wrong input type for phone (`type="tel"`)

### Phase 4: Pre-Deployment Verification
**Rationale:** The production env var gap is operational, not code — it can only be verified by testing on the deployed URL. This is a distinct phase to ensure it is not skipped.
**Delivers:** Confirmed form submission on the Vercel production URL; env vars set in dashboard for all three environments; row visible in Supabase Table Editor after live test.
**Avoids:** Production env var failure (Pitfall 3)
**Verification:** Complete the "Looks Done But Isn't" checklist from PITFALLS.md.

### Phase Ordering Rationale

- Database before code: the `run_club_signups` table is a hard dependency; no form can be end-to-end tested without it. Creating it first also forces RLS policy verification before any UI obscures the issue.
- Hook before form: isolating the data layer first lets the submission logic be validated independently and keeps the form component purely declarative.
- Page/routing last: the page wraps the form; the route makes the page reachable. These changes to `AppRouter.tsx` and `Navigation.tsx` are trivial once the form works.
- Deployment verification as its own phase: the Vercel env var check is easy to assume is done and easy to skip; making it explicit prevents the most common production failure mode.

### Research Flags

Phases with standard, well-documented patterns (skip additional research):
- **Phase 1 (Database Setup):** SQL for table creation, RLS, and UNIQUE constraint is fully documented in Supabase official docs and confirmed in PITFALLS.md.
- **Phase 2 (Data Layer Hook):** Custom hook pattern is standard React; Supabase JS v2 insert API is stable and well-documented.
- **Phase 3 (UI):** Form component pattern follows existing codebase conventions exactly; Framer Motion usage mirrors existing pages.
- **Phase 4 (Deployment):** Operational checklist only; no research needed.

No phases require `/gsd:research-phase` during planning — this is a tightly scoped, well-understood domain with full codebase visibility.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All dependencies directly inspected in `package.json`; Supabase client confirmed in `src/lib/supabase.ts`; no version conflicts |
| Features | HIGH (core) / MEDIUM (fitness-specific) | Core form UX patterns are well-established; run club specific patterns extrapolated from general event signup research |
| Architecture | HIGH | Existing codebase fully inspected; new structure directly mirrors `AboutPage.tsx` and existing hook conventions |
| Pitfalls | HIGH | All critical pitfalls verified against official Supabase docs and confirmed by multiple community sources |

**Overall confidence:** HIGH

### Gaps to Address

- **Attendee count feature timing:** Research recommends deferring the COUNT display until there are enough signups to create genuine social proof (>5). The exact threshold is a product judgment call for the organizer — flag this when the first event runs.
- **Phone field optionality:** FEATURES.md notes that phone optional would be a UX improvement, but the project spec keeps it required. If conversion is lower than expected, making phone optional is the first lever to pull.
- **Rate limiting:** Supabase anon key has default rate limits sufficient for a small community event. If the run club grows significantly, a server-side function or honeypot field may be needed. Not a concern for the current milestone.
- **GDPR / data retention:** Storing phone numbers creates a data retention obligation. For a small local event this is low risk in practice, but worth documenting and addressing if the run club becomes recurring.

## Sources

### Primary (HIGH confidence)
- Supabase JS insert docs: https://supabase.com/docs/reference/javascript/insert — insert API, error shape, returning behavior
- Supabase RLS guide: https://supabase.com/docs/guides/database/postgres/row-level-security — anon role policies
- Supabase RLS Simplified: https://supabase.com/docs/guides/troubleshooting/rls-simplified-BJTcS8 — silent failure modes
- Existing codebase: `src/AppRouter.tsx`, `src/pages/AboutPage.tsx`, `src/components/layout/Navigation.tsx`, `src/lib/supabase.ts`, `.planning/codebase/CONCERNS.md` — direct inspection, highest confidence

### Secondary (MEDIUM confidence)
- LogRocket: React Hook Form vs. native useState — confirmed RHF is overkill for small forms
- OpenReplay: Prevent double form submissions — loading state and button disabling patterns
- Pencil & Paper: Success message UX best practices — persistent confirmation state
- LogRocket: Inline vs. after-submission validation — inline preferred for single-step forms
- Cvent / Add to Calendar PRO: Event registration best practices — table stakes features

### Tertiary (LOW confidence)
- Unbounce: Fitness landing page patterns — marketing content, fitness-adjacent context only; used only to confirm general conversion principles

---
*Research completed: 2026-03-05*
*Ready for roadmap: yes*
