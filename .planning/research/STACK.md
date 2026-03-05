# Stack Research

**Domain:** Signup form with Supabase insert — React SPA
**Researched:** 2026-03-05
**Confidence:** HIGH

## Context: What Already Exists

The existing project provides everything needed for this milestone at the infrastructure level. No new core framework, routing, styling, or animation libraries are required. The Supabase client is already initialized at `src/lib/supabase.ts` and uses the anon key from env vars — this is the correct client for public insert operations.

```typescript
// src/lib/supabase.ts — already in place, no changes needed
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

This file is the integration point. The signup form component imports `supabase` directly from here and calls `.from('run_club_signups').insert(...)`.

---

## Recommended Stack

### Core Technologies (All Already Installed)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | ^18.3.1 | Component and state management for the form | Already in project; `useState` is sufficient for a 3-field form |
| @supabase/supabase-js | ^2.98.0 | Database insert | Already installed and configured; anon key supports INSERT with a permissive RLS policy |
| Tailwind CSS | ^3.4.18 | Form styling | Already in project with Holee Bao brand theme; no new CSS library needed |

### Supporting Libraries (New Additions — Optional)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| react-hook-form | ^7.x | Form state management and validation | Use IF you want uncontrolled inputs and built-in validation without manual `useState` wiring. Reduces re-renders. Adds ~25KB. |
| zod | ^3.x | Schema validation with TypeScript inference | Use together with react-hook-form via `@hookform/resolvers` if type-safe validation matters |
| @hookform/resolvers | ^3.x | Connects zod schema to react-hook-form | Required only if using both RHF + zod |

**Recommendation for this milestone: do NOT add react-hook-form or zod.**

This is a 3-field form (name, email, phone). Native `useState` + simple inline validation is less code to write, less code to maintain, and introduces zero new dependencies. React Hook Form earns its weight on forms with 10+ fields, dynamic field arrays, or complex cross-field validation. None of that applies here.

---

## Installation

No new packages needed for the recommended approach.

```bash
# Nothing to install — all required dependencies are present
```

If the team later decides to add validation libraries:

```bash
npm install react-hook-form zod @hookform/resolvers
```

---

## Supabase Insert Pattern

The correct pattern for a public unauthenticated insert in supabase-js v2:

```typescript
const { error } = await supabase
  .from('run_club_signups')
  .insert({
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
  })
```

Key points:
- Pass a single object (not an array) for a single row insert — v2 accepts either
- Destructure `error` to detect failures; `data` is not needed for insert-only operations
- No auth token required — anon key handles this when RLS policy allows insert from `anon` role

---

## Supabase Database Setup Required

Before the form can write data, the Supabase project needs:

1. **Create the table** in Supabase SQL editor or Table editor:
   ```sql
   create table run_club_signups (
     id uuid default gen_random_uuid() primary key,
     name text not null,
     email text not null,
     phone text,
     created_at timestamptz default now()
   );
   ```

2. **Enable RLS** (Supabase enables this by default on new tables via the UI, but verify):
   ```sql
   alter table run_club_signups enable row level security;
   ```

3. **Create an INSERT policy for the anon role**:
   ```sql
   create policy "Allow public insert"
   on run_club_signups
   for insert
   to anon
   with check (true);
   ```

   This allows any unauthenticated visitor to insert a signup row. `with check (true)` means no row-level constraints beyond the table schema. This is intentional for a public event signup.

4. **No SELECT policy needed** — the form never reads back rows; it only confirms the insert succeeded via the absence of `error`.

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Formik | Heavier than react-hook-form, slower, no meaningful advantage for small forms | Native `useState` for 3-field forms |
| Supabase Realtime subscriptions | Overkill — the form only needs a one-shot insert, not live data | Standard `await supabase.from().insert()` |
| Server-side functions / Edge Functions | No server needed; anon client can insert directly with the right RLS policy | Direct client insert |
| Email validation libraries (e.g., validator.js) | Unnecessary dependency | `type="email"` on the input + HTML5 constraint validation catches the common case |
| React 19 `useActionState` | App is React 18; this API is not available without upgrading | `useState` + async submit handler |

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Native `useState` form | react-hook-form | When form has 10+ fields, dynamic arrays, or complex validation |
| Direct Supabase client insert | Supabase Edge Function | When you need server-side logic (rate limiting, email sending, business validation) before persisting |
| Tailwind form styles (custom) | shadcn Form component | shadcn is already a dev dependency — could use its Form wrapper if standardized UI components are desired across the site later |

**Note on shadcn:** `shadcn` is present in `devDependencies` at ^3.5.0. Its Form component wraps react-hook-form and provides accessible, styled form primitives. This is worth considering if the project intends to use shadcn components broadly, but it's overkill for a single signup form.

---

## Stack Patterns by Variant

**If keeping it simple (recommended):**
- `useState` for form fields, async submit handler, direct supabase insert
- Inline error message rendered from `error.message`
- Confirmation state via a `submitted` boolean in component state

**If adding validation library later:**
- Add react-hook-form + zod + @hookform/resolvers
- Define zod schema: `name` required string, `email` valid email format, `phone` optional string
- Use `zodResolver` in `useForm({ resolver: zodResolver(schema) })`

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| @supabase/supabase-js ^2.98.0 | React 18.3.x | No issues; client is framework-agnostic |
| react-hook-form ^7.x (if added) | React 18.3.x | Fully compatible; not compatible with React 19 Server Components (not applicable here) |
| zod ^3.x (if added) | react-hook-form ^7.x | Use @hookform/resolvers to bridge; zod 4 is a separate major and not yet stable |

---

## Sources

- Supabase JS insert docs: https://supabase.com/docs/reference/javascript/insert — insert API signature and error handling (HIGH confidence)
- Supabase RLS docs: https://supabase.com/docs/guides/database/postgres/row-level-security — anon role policy setup (HIGH confidence)
- React Hook Form docs: https://react-hook-form.com/ — library scope and when it earns its weight (HIGH confidence)
- LogRocket: React Hook Form vs React 19 — confirmed RHF is overkill for simple forms (MEDIUM confidence, WebSearch)
- Existing project `package.json` and `src/lib/supabase.ts` — confirmed installed versions and client setup (HIGH confidence, direct inspection)

---
*Stack research for: Holee Bao community page — run club signup form*
*Researched: 2026-03-05*
