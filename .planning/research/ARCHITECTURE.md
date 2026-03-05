# Architecture Research

**Domain:** Community page + Supabase signup form integration into existing React SPA
**Researched:** 2026-03-05
**Confidence:** HIGH (codebase is fully visible, Supabase JS SDK docs well-established)

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Client)                          │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────────┐  │
│  │  Navigation  │  │ CommunityPage│  │  Other Pages           │  │
│  │  (updated)  │  │  (new)       │  │  Home/About/Location   │  │
│  └──────┬──────┘  └──────┬───────┘  └────────────────────────┘  │
│         │                │                                        │
│  ┌──────┴──────────────────────────────────────────────────┐     │
│  │                   AppRouter.tsx (updated)               │     │
│  │   Route: /community → <CommunityPage />                 │     │
│  └──────────────────────────────┬──────────────────────────┘     │
├─────────────────────────────────┼───────────────────────────────┤
│                   CommunityPage composition                       │
│  ┌──────────────────┐  ┌────────┴────────────────────────────┐   │
│  │  RunClubIntro    │  │  RunClubSignupForm                  │   │
│  │  (section)       │  │  (section, stateful)               │   │
│  └──────────────────┘  └────────┬────────────────────────────┘   │
│                                  │                                │
│                     ┌────────────┴──────────────┐                │
│                     │  useRunClubSignup (hook)   │                │
│                     │  - form state              │                │
│                     │  - submission logic        │                │
│                     │  - loading/error/success   │                │
│                     └────────────┬──────────────┘                │
├──────────────────────────────────┼────────────────────────────── ┤
│                        Data Layer                                 │
│                     ┌────────────┴──────────────┐                │
│                     │  src/lib/supabase.ts       │                │
│                     │  (existing client)         │                │
│                     └────────────┬──────────────┘                │
└──────────────────────────────────┼────────────────────────────── ┘
                                   │ HTTPS (anon key)
                         ┌─────────┴──────────┐
                         │  Supabase Platform  │
                         │  run_club_signups   │
                         │  table (new)        │
                         └────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | File Location |
|-----------|----------------|---------------|
| `Navigation` (updated) | Add "Community" link to nav links array | `src/components/layout/Navigation.tsx` |
| `AppRouter` (updated) | Register `/community` route | `src/AppRouter.tsx` |
| `CommunityPage` (new) | Page shell — scroll setup, layout, Footer | `src/pages/CommunityPage.tsx` |
| `RunClubIntro` (new, optional) | Static descriptive section about run club | Inline in `CommunityPage.tsx` or extracted |
| `RunClubSignupForm` (new) | Form UI with input fields, states, confirmation | `src/components/community/RunClubSignupForm.tsx` |
| `useRunClubSignup` (new) | Form state, validation, Supabase insert, result | `src/hooks/useRunClubSignup.ts` |

## Recommended Project Structure

New files only — everything else is unchanged:

```
src/
├── pages/
│   └── CommunityPage.tsx          # New page (mirrors AboutPage.tsx pattern)
├── components/
│   └── community/                 # New folder for community feature
│       └── RunClubSignupForm.tsx  # Controlled form component
├── hooks/
│   └── useRunClubSignup.ts        # Supabase submission logic isolated here
└── lib/
    └── supabase.ts                # EXISTING — no changes needed
```

### Structure Rationale

- **`src/pages/CommunityPage.tsx`:** Follows the existing pattern exactly — one file per route, self-contained scroll setup, uses Footer, uses `motion.div` with `whileInView` animations.
- **`src/components/community/`:** Isolates community feature components. Keeps the feature cohesive and avoids polluting the shared `ui/` or `effects/` folders with feature-specific code.
- **`src/hooks/`:** New folder, but the hook pattern is conventional React. Isolating Supabase logic here keeps the form component pure UI and makes the submission easy to test or swap.

## Supabase Table Schema

Create this table in the Supabase dashboard (or via SQL editor):

```sql
create table run_club_signups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  phone       text,
  created_at  timestamptz not null default now()
);

-- Prevent duplicate email registrations
create unique index run_club_signups_email_idx on run_club_signups (email);

-- Row Level Security: allow anon inserts, deny reads from client
alter table run_club_signups enable row level security;

create policy "Allow anon insert"
  on run_club_signups
  for insert
  to anon
  with check (true);
```

**Column notes:**
- `phone` is nullable — field is optional in the form (name + email required)
- `email` unique index prevents accidental double-registrations
- RLS allows the anon key (used in the browser) to insert but not select — signups are write-only from the client, readable only from the Supabase dashboard or a service-role key

## Architectural Patterns

### Pattern 1: Page as Composition Root

**What:** `CommunityPage.tsx` is a thin shell that composes section components and handles page-level concerns (scroll setup, Footer). It does not own form logic.

**When to use:** Matches how `AboutPage.tsx` is structured. Keeps pages readable.

**Trade-offs:** Tiny bit more indirection, but makes each concern independently editable.

```typescript
// CommunityPage.tsx sketch
export default function CommunityPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    // ... same pattern as AboutPage
  }, []);

  return (
    <div className="min-h-screen bg-bao-golden px-6 pt-24 pb-8 ...">
      <div className="max-w-4xl mx-auto w-full">
        <RunClubIntroSection />
        <RunClubSignupForm />
        <Footer className="mt-8" />
      </div>
    </div>
  );
}
```

### Pattern 2: Custom Hook for Side Effects

**What:** `useRunClubSignup` owns all mutable state and the Supabase call. The form component receives state and handlers as props or via the hook directly.

**When to use:** Any time a component needs async submission with loading/error/success states. Keeps JSX clean.

**Trade-offs:** Adds one file. Worth it — mixing Supabase calls into JSX makes the component hard to read and re-test.

```typescript
// useRunClubSignup.ts sketch
type Status = 'idle' | 'loading' | 'success' | 'error';

export function useRunClubSignup() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const submit = async (fields: { name: string; email: string; phone: string }) => {
    setStatus('loading');
    const { error } = await supabase
      .from('run_club_signups')
      .insert([fields]);

    if (error) {
      // Handle unique email violation gracefully
      setErrorMessage(error.code === '23505'
        ? 'Looks like you\'re already signed up!'
        : 'Something went wrong. Please try again.');
      setStatus('error');
    } else {
      setStatus('success');
    }
  };

  return { status, errorMessage, submit };
}
```

### Pattern 3: Controlled Form with Inline Validation

**What:** Each input is a controlled `<input>` bound to local state in `RunClubSignupForm`. Client-side validation (non-empty name, valid email format) runs on submit, before the Supabase call.

**When to use:** Simple forms with 2-3 fields. No need for a form library (react-hook-form, Formik) at this scale.

**Trade-offs:** For 3 fields, this is the right choice. If the form grows beyond 5 fields, consider react-hook-form.

```typescript
// RunClubSignupForm.tsx sketch
export default function RunClubSignupForm() {
  const [fields, setFields] = useState({ name: '', email: '', phone: '' });
  const { status, errorMessage, submit } = useRunClubSignup();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fields.name || !fields.email) return;
    submit(fields);
  };

  if (status === 'success') return <ConfirmationMessage />;

  return (
    <form onSubmit={handleSubmit}>
      {/* inputs */}
      {status === 'error' && <p>{errorMessage}</p>}
      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Signing up...' : 'Sign Me Up'}
      </button>
    </form>
  );
}
```

## Data Flow

### Form Submission Flow

```
User fills form fields
    ↓
[RunClubSignupForm] — local onChange → updates field state
    ↓
User clicks Submit
    ↓
[RunClubSignupForm] — calls submit(fields) from hook
    ↓
[useRunClubSignup] — sets status: 'loading'
    ↓
[supabase.ts client] — INSERT into run_club_signups
    ↓
Supabase Platform processes INSERT
    ↓ (success path)
[useRunClubSignup] — sets status: 'success'
    ↓
[RunClubSignupForm] — renders <ConfirmationMessage />

    ↓ (error path)
[useRunClubSignup] — sets status: 'error', sets errorMessage
    ↓
[RunClubSignupForm] — renders error inline, form stays visible
```

### Navigation Flow (existing pattern, extended)

```
User clicks "Community" in Navigation
    ↓
React Router matches /community
    ↓
ScrollToTop fires (existing utility in AppRouter)
    ↓
CommunityPage mounts, useEffect scrolls to top
    ↓
Framer Motion animates sections in via whileInView
    ↓
BackgroundEffects remains off (only activates on /)
```

### State Management

All state is local to the feature — no global store needed:

```
RunClubSignupForm (local state)
    fields: { name, email, phone }          ← useState
    ↓ calls hook
useRunClubSignup (local state in hook)
    status: idle | loading | success | error ← useState
    errorMessage: string | null             ← useState
```

## Integration with Existing Routing

Two files require minimal additions:

**`src/AppRouter.tsx`** — add one import and one Route:
```typescript
import CommunityPage from './pages/CommunityPage';
// ...
<Route path="/community" element={<CommunityPage />} />
```

**`src/components/layout/Navigation.tsx`** — add one entry to the `links` array:
```typescript
const links = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/location', label: 'Location' },
  { path: '/community', label: 'Community' },  // add this
];
```

The mobile menu renders from the same `links` array, so it gets the new link for free.

## Suggested Build Order

Dependencies drive the order — each step unblocks the next:

| Step | Task | Why This Order |
|------|------|----------------|
| 1 | Create `run_club_signups` table in Supabase + enable RLS | Must exist before any code can insert |
| 2 | Create `src/hooks/useRunClubSignup.ts` | Data layer before UI; can be tested in isolation |
| 3 | Create `src/components/community/RunClubSignupForm.tsx` | Depends on hook from step 2 |
| 4 | Create `src/pages/CommunityPage.tsx` | Depends on form from step 3 |
| 5 | Add route to `src/AppRouter.tsx` | Page must exist before route |
| 6 | Add nav link to `src/components/layout/Navigation.tsx` | Route must work before surfacing in nav |

## Anti-Patterns

### Anti-Pattern 1: Supabase Call Directly in JSX

**What people do:** Put `supabase.from(...).insert(...)` directly in an `onSubmit` handler inside the component.
**Why it's wrong:** Mixes data and presentation; `status` state becomes ad hoc; harder to reuse or test.
**Do this instead:** Put it in `useRunClubSignup`. The component stays declarative.

### Anti-Pattern 2: Exposing the Table to Anon Reads

**What people do:** Skip RLS configuration and leave the default (allow all).
**Why it's wrong:** The anon key is public (visible in browser). Anyone can then `SELECT` all signup records (names, emails, phones) directly from the API.
**Do this instead:** Enable RLS immediately. Allow anon `INSERT`, deny anon `SELECT`. Only allow reads via Supabase dashboard or a server-side service-role key.

### Anti-Pattern 3: Showing Raw Supabase Error Messages to Users

**What people do:** Render `error.message` from the Supabase response directly in the UI.
**Why it's wrong:** Messages like "duplicate key value violates unique constraint" leak implementation details and are user-hostile.
**Do this instead:** Map known error codes (e.g. `23505` for unique violation) to friendly messages in `useRunClubSignup`.

### Anti-Pattern 4: Skipping the Confirmation State

**What people do:** Reset the form after submission with no visible confirmation.
**Why it's wrong:** Users have no feedback that the action succeeded and may resubmit.
**Do this instead:** Replace the form with a `<ConfirmationMessage />` component on `status === 'success'`. Keep it simple — a thank-you message is enough.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Supabase | Direct client insert via existing `src/lib/supabase.ts` | Anon key; RLS required for safety |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `CommunityPage` ↔ `RunClubSignupForm` | Direct render (no props needed from page) | Form is self-contained |
| `RunClubSignupForm` ↔ `useRunClubSignup` | Hook call — returns `{ status, errorMessage, submit }` | Clean interface |
| `useRunClubSignup` ↔ `supabase.ts` | Direct import of exported `supabase` client | Same pattern future data features will use |
| `AppRouter` ↔ `CommunityPage` | React Router `<Route>` element prop | Identical to existing routes |
| `Navigation` ↔ `CommunityPage` | React Router `<Link to="/community">` | Via the `links` array |

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-500 signups | Current architecture is sufficient; Supabase free tier handles this easily |
| 500-5k signups | No changes needed; add email column index if querying by email frequently |
| Future: multiple events | Add an `event_id` foreign key column; create an `events` table; form passes selected event |

The current design is intentionally minimal for a single-event headcount. When/if the run club grows to recurring events, the hook and form can be extended without restructuring the page.

## Sources

- Supabase JS SDK v2 documentation (insert, RLS): https://supabase.com/docs/reference/javascript/insert
- Supabase Row Level Security guide: https://supabase.com/docs/guides/database/postgres/row-level-security
- Existing codebase: `src/AppRouter.tsx`, `src/pages/AboutPage.tsx`, `src/components/layout/Navigation.tsx`, `src/lib/supabase.ts` (read directly, HIGH confidence)
- React Router v7 route definition pattern: matches existing `AppRouter.tsx` conventions

---
*Architecture research for: Community page + Supabase signup — Holee Bao React SPA*
*Researched: 2026-03-05*
