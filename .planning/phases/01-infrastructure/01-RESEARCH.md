# Phase 1: Infrastructure - Research

**Researched:** 2026-03-06
**Domain:** Supabase PostgreSQL — table creation, Row Level Security, Vercel environment variables
**Confidence:** HIGH

## Summary

This phase creates the `run_club_signups` table in the already-configured Supabase project and secures it so that anonymous users (the public) can INSERT rows but cannot read, update, or delete them. The Supabase client (`src/lib/supabase.ts`) and environment variables are already in place — no new packages are needed.

The core work is pure SQL: one `CREATE TABLE` statement, one `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`, and one `CREATE POLICY` for anonymous INSERT. A secondary task is confirming the production env vars are present in the Vercel dashboard and noting that they must be present before any live form submission will work.

The existing `src/lib/supabase.ts` does NOT need changes for Phase 1. It exports a ready `supabase` client; the form implementation in Phase 2 will import and use it.

**Primary recommendation:** Execute the SQL migration directly against the Supabase project using the Supabase MCP tools (which are available in this environment), then manually verify the table and policy in the Supabase dashboard. Do NOT use the Supabase CLI migration file workflow — the project has no local Supabase setup and it is not needed.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| INFRA-01 | `run_club_signups` table with columns: name (text, not null), email (text, unique, not null), contact_consent (boolean, default false), created_at (timestamptz, default now()) | Full DDL below; covered by Standard Stack and Code Examples sections |
| INFRA-02 | Row Level Security enabled on table with INSERT-only policy for anon role | Exact RLS SQL verified against official Supabase docs; covered by Architecture Patterns |
| INFRA-03 | Production Supabase env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) verified in Vercel dashboard | Manual verification step; covered by Common Pitfalls and Validation Architecture |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @supabase/supabase-js | 2.98.0 (installed) | Supabase client for data operations | Already in project, official client |
| Supabase PostgreSQL | Managed (project) | Stores signup rows | Already configured, env vars present |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Supabase MCP tools | (env) | Execute SQL against the live project without CLI | Use for this phase — no local Supabase CLI setup exists |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Direct SQL via MCP | supabase CLI migrations | CLI requires `supabase init`, local Docker, full local setup — unnecessary overhead for this project |
| Direct SQL via MCP | Supabase Dashboard SQL editor (manual) | Dashboard works but is not reproducible; MCP approach is verifiable and scriptable |

**Installation:** None required. `@supabase/supabase-js` is already installed.

## Architecture Patterns

### Recommended Approach: Direct SQL Execution via Supabase MCP

Since the project has no local Supabase CLI setup and the Supabase MCP tools are available in this environment, execute the DDL and RLS SQL directly against the live project. This is the simplest path that avoids CLI bootstrapping.

**Execution order:**
1. Create the table
2. Enable RLS on the table
3. Create the INSERT policy for anon role
4. Verify table exists and policy is active

### Pattern 1: Table Creation DDL

**What:** Standard PostgreSQL CREATE TABLE with NOT NULL, UNIQUE, and DEFAULT constraints.
**When to use:** Once, on first execution. If re-run, use `CREATE TABLE IF NOT EXISTS` to be idempotent.
**Example:**
```sql
-- Source: Supabase official docs — Tables and Data, verified 2026-03-06
CREATE TABLE IF NOT EXISTS public.run_club_signups (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL,
  email       text NOT NULL UNIQUE,
  contact_consent boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
```

**Notes on column choices:**
- `id` as IDENTITY surrogate key is standard Supabase practice; the requirements do not specify it but it is strongly recommended for row-level operations and future Admin use
- `email UNIQUE` is a requirements-specified constraint (INFRA-01) — enforced at the database level, not just application level
- `contact_consent DEFAULT false` means the column is always present; no NULL handling needed in the form
- `created_at DEFAULT now()` means the client never needs to send this value

### Pattern 2: Enable Row Level Security

**What:** Locks down the table so no role can access it without an explicit policy.
**When to use:** Immediately after CREATE TABLE. Required before adding policies.
**Example:**
```sql
-- Source: Supabase RLS docs — https://supabase.com/docs/guides/database/postgres/row-level-security
ALTER TABLE public.run_club_signups ENABLE ROW LEVEL SECURITY;
```

### Pattern 3: INSERT-Only Policy for anon Role

**What:** Grants anonymous (public) users the right to INSERT a row, with no conditions on row content.
**When to use:** After enabling RLS. This is the ONLY policy for this table.
**Example:**
```sql
-- Source: Supabase RLS docs and community verification, 2026-03-06
-- WITH CHECK (true) means: any row data is acceptable for anon inserts
CREATE POLICY "allow_anon_insert"
ON public.run_club_signups
FOR INSERT
TO anon
WITH CHECK (true);
```

**Critical:** Do NOT create a SELECT, UPDATE, or DELETE policy for `anon`. The table will be write-only for public users. Authenticated users (e.g., future admin) are a separate concern — omitted here per Out of Scope decision.

### Pattern 4: Client-Side Insert (for Phase 2 reference)

**What:** The supabase-js v2 insert call that Phase 2 will use. Critical: do NOT chain `.select()`.
**Why no `.select()`:** In supabase-js v2, `.insert()` without `.select()` does not attempt to read back the inserted row. This means no SELECT permission is needed on the table — the anon INSERT policy is sufficient. Chaining `.select()` would trigger a SELECT which would be blocked by RLS (no SELECT policy), causing an error.
**Example:**
```sql
-- Source: Supabase JS reference — https://supabase.com/docs/reference/javascript/insert
const { error } = await supabase
  .from('run_club_signups')
  .insert({
    name: formData.name,
    email: formData.email,
    contact_consent: formData.contactConsent,
  })
```

### Anti-Patterns to Avoid
- **Chaining `.select()` after `.insert()` in Phase 2:** With INSERT-only RLS, this causes a permission error because no SELECT policy exists for anon. Simply use `const { error } = await supabase.from(...).insert(...)` and check `error`.
- **Creating a SELECT policy for anon on this table:** Unnecessary and a potential privacy exposure (anyone could enumerate all signups). The form only needs to know if the INSERT succeeded.
- **Skipping the UNIQUE constraint on email:** The constraint must be at the database level — application-level uniqueness checks have race conditions. The client should handle the resulting Postgres error code `23505` (unique_violation) gracefully (Phase 2 concern).
- **Setting `returning: 'minimal'` (old v1 pattern):** This option does not exist in supabase-js v2. The correct v2 pattern is simply omitting `.select()`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Access control | Custom auth middleware | Supabase RLS policies | RLS is enforced at the DB level — cannot be bypassed by clever client calls |
| Uniqueness enforcement | Application-level duplicate check | UNIQUE constraint on `email` column | Race conditions between check and insert; DB constraint is atomic |
| Timestamp recording | Client-sent `created_at` | `DEFAULT now()` on column | Client timestamps can be wrong/spoofed; server-side default is reliable |

**Key insight:** Supabase RLS is PostgreSQL Row Level Security — it runs inside the database engine, not in application code. It cannot be bypassed by API calls. This makes it the correct place to enforce "public can only write, never read."

## Common Pitfalls

### Pitfall 1: Chaining `.select()` After `.insert()` With INSERT-Only RLS
**What goes wrong:** The insert succeeds but the SELECT to return the new row is blocked by RLS, resulting in a permissions error thrown to the client.
**Why it happens:** supabase-js v2 `.insert().select()` is a two-step operation: INSERT then SELECT. With no SELECT policy for anon, the second step fails.
**How to avoid:** Use `const { error } = await supabase.from(...).insert(...)` — no `.select()`. Check only `error`.
**Warning signs:** Error message mentions RLS or row-level security after what should be a successful insert.

### Pitfall 2: RLS Enabled But No Policy — All Requests Blocked
**What goes wrong:** After enabling RLS, even legitimate inserts return a permission error.
**Why it happens:** RLS blocks ALL access when enabled with zero policies. This is the intended PostgreSQL default ("default deny").
**How to avoid:** Always run the `CREATE POLICY` step immediately after `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`. Never leave a table with RLS enabled and no policies unless you intend to lock it completely.
**Warning signs:** `{ error: { code: "42501", message: "new row violates row-level security policy" } }` immediately after enabling RLS.

### Pitfall 3: Table Exists in Wrong Schema
**What goes wrong:** Table created in a non-public schema is inaccessible to the Supabase anon key via the REST API.
**Why it happens:** The Supabase API (PostgREST) only exposes the `public` schema by default.
**How to avoid:** Always use `public.run_club_signups` in DDL statements.
**Warning signs:** Table visible in Supabase dashboard under a different schema; API returns 404 on the table.

### Pitfall 4: Vercel Env Vars Missing in Production Environment
**What goes wrong:** Production deployment returns connection errors or silently fails; dev environment works fine.
**Why it happens:** Vercel env vars must be explicitly added for the Production environment. Adding them for Preview or Development does not automatically apply to Production.
**How to avoid:** In Vercel dashboard, navigate to Settings > Environment Variables. Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` have the Production environment checkbox ticked. Redeploy after adding.
**Warning signs:** Local dev works; deployed site's form returns network errors or blank responses.

### Pitfall 5: Vite env var prefix (`VITE_`) Required
**What goes wrong:** Environment variable is added without the `VITE_` prefix and is `undefined` in browser code.
**Why it happens:** Vite only exposes env vars with the `VITE_` prefix to client-side code via `import.meta.env`.
**How to avoid:** Always use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` exactly — both in the `.env` file and in the Vercel dashboard. The existing `src/lib/supabase.ts` already uses the correct names.
**Warning signs:** `supabaseUrl` is `undefined` at runtime; Supabase client throws "supabaseUrl is required."

## Code Examples

### Full Migration SQL (execute in order)
```sql
-- Source: Supabase official docs, verified 2026-03-06

-- Step 1: Create table
CREATE TABLE IF NOT EXISTS public.run_club_signups (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name            text NOT NULL,
  email           text NOT NULL UNIQUE,
  contact_consent boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Step 2: Enable Row Level Security
ALTER TABLE public.run_club_signups ENABLE ROW LEVEL SECURITY;

-- Step 3: Create INSERT-only policy for anonymous users
CREATE POLICY "allow_anon_insert"
ON public.run_club_signups
FOR INSERT
TO anon
WITH CHECK (true);
```

### Verification Queries (run after migration to confirm)
```sql
-- Confirm table exists with correct columns
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'run_club_signups'
ORDER BY ordinal_position;

-- Confirm RLS is enabled
SELECT relname, relrowsecurity
FROM pg_class
WHERE relname = 'run_club_signups';

-- Confirm policy exists
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'run_club_signups';
```

### Existing Supabase Client (no changes needed)
```typescript
// src/lib/supabase.ts — current state, no modifications required for Phase 1
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `returning: 'minimal'` option in `.insert()` | Omit `.select()` chaining | supabase-js v2 (2022+) | The `returning` option is v1 only. In v2, don't chain `.select()` if you don't need the row back. |
| `auth.role() = 'anon'` in WITH CHECK | `WITH CHECK (true)` to anon role | Current best practice | `TO anon` in the policy header restricts to the anon role; the WITH CHECK expression then validates row content (true = all rows allowed) |

**Deprecated/outdated:**
- `returning: 'minimal'` parameter in `.insert()`: v1 pattern, does not exist in supabase-js v2. Use bare `.insert()` with no `.select()`.

## Open Questions

1. **Does the Supabase project already have any tables or policies that might conflict?**
   - What we know: INTEGRATIONS.md confirms the client is initialized but "not actively used" — implies no prior table usage
   - What's unclear: Unknown if the Supabase project dashboard has any existing schema configuration
   - Recommendation: Before running CREATE TABLE, check the Supabase dashboard's Table Editor to confirm `run_club_signups` does not already exist. The `IF NOT EXISTS` guard in the DDL prevents errors if it does.

2. **Are the Vercel env vars already set (INFRA-03)?**
   - What we know: The `.env` file exists locally (INTEGRATIONS.md); project is deployed to Vercel
   - What's unclear: Whether someone previously added these to the Vercel dashboard
   - Recommendation: The planner should include a manual verification task — navigate to Vercel project Settings > Environment Variables and confirm both vars exist for the Production environment.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Playwright 1.57.0 (installed as devDependency) |
| Config file | None — see Wave 0 gaps |
| Quick run command | Not yet configured |
| Full suite command | Not yet configured |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INFRA-01 | `run_club_signups` table exists with correct schema | manual-only | Run verification SQL in Supabase dashboard | N/A |
| INFRA-02 | Anon INSERT succeeds; anon SELECT blocked | manual-only | Test via Supabase SQL editor or Postman with anon key | N/A |
| INFRA-03 | Production env vars present in Vercel dashboard | manual-only | Navigate Vercel dashboard Settings > Environment Variables | N/A |

**Justification for manual-only:** Phase 1 is pure infrastructure — it creates a database table and verifies a deployment configuration. There is no application code to unit test. The validation is: does the table exist, does the policy work, are the env vars present. These are verified by SQL queries against the live Supabase instance and a Vercel dashboard check, not by automated code tests.

Automated Playwright E2E tests for the form flow (which indirectly validate the infrastructure) will be written in Phase 2 when the form component exists.

### Sampling Rate
- **Per task commit:** Run verification SQL queries in Supabase dashboard after each SQL step
- **Per wave merge:** Confirm all three verification queries pass; confirm Vercel env vars present
- **Phase gate:** All three verification queries return expected results + Vercel env vars confirmed before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `playwright.config.ts` — E2E framework config (needed for Phase 2, not Phase 1)
- [ ] `tests/e2e/signup.spec.ts` — Form submission E2E test (Phase 2 concern)

**Phase 1 has no automated test gaps** — infrastructure is validated by SQL verification queries, which are documented in the Code Examples section above. No test file needs to be created before Phase 1 implementation.

## Sources

### Primary (HIGH confidence)
- [Supabase RLS Docs](https://supabase.com/docs/guides/database/postgres/row-level-security) — RLS enable syntax, policy syntax, TO clause, WITH CHECK
- [Supabase JS Insert Reference](https://supabase.com/docs/reference/javascript/insert) — v2 insert syntax, omitting .select() for no-return inserts
- [Supabase Securing Your API](https://supabase.com/docs/guides/api/securing-your-api) — anon key behavior with RLS
- Project files: `src/lib/supabase.ts`, `package.json`, `.planning/codebase/INTEGRATIONS.md`, `.planning/codebase/STACK.md` — confirmed existing client setup and package versions

### Secondary (MEDIUM confidence)
- [GitHub Discussion #6757 — Allowing insert for anon users](https://github.com/orgs/supabase/discussions/6757) — confirmed `returning: 'minimal'` is v1 pattern; v2 solution is omitting `.select()`
- [Vercel Environment Variables community guide](https://community.vercel.com/t/supabase-environment-variables-not-available-for-development-environment/1838) — Vercel env var scope configuration

### Tertiary (LOW confidence)
- None — all critical claims verified against official sources.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — client already installed, versions confirmed from package.json
- Architecture: HIGH — DDL and RLS SQL verified against official Supabase docs
- Pitfalls: HIGH — supabase-js v2 `.select()` behavior verified against official reference; RLS default-deny verified against official docs
- Env var verification: MEDIUM — Vercel dashboard procedure verified via community docs, but actual state of env vars is unknown until checked

**Research date:** 2026-03-06
**Valid until:** 2026-06-06 (Supabase RLS syntax is stable; supabase-js v2 API is stable)
