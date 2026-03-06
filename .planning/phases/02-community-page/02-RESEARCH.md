# Phase 2: Community Page - Research

**Researched:** 2026-03-06
**Domain:** React SPA — page routing, controlled form, Supabase insert, canvas-confetti, Playwright E2E
**Confidence:** HIGH

## Summary

This phase builds the `/community` route: a page with a run club intro section and a signup form that writes to the `run_club_signups` Supabase table created in Phase 1. The entire stack is already in the project — no new runtime dependencies are needed except `@types/canvas-confetti` (devDependency for TypeScript types). All patterns are visible from direct codebase inspection.

The page follows the exact structure of `AboutPage.tsx` and `LocationPage.tsx`: a `div.min-h-screen.bg-bao-golden` wrapper, `max-w-4xl mx-auto` content column, `motion.div` cards with `whileInView` entrance animations, and a `Footer` at the bottom. The route is registered by adding one `<Route>` to `AppRouter.tsx` and one object to the `links` array in `Navigation.tsx` — the two files that must be modified.

The critical Supabase constraint from Phase 1 research applies directly here: use `const { error } = await supabase.from('run_club_signups').insert({...})` with no `.select()` chaining. Success is `!error`. The duplicate-email Postgres error code `23505` must be caught and mapped to a friendly message. All submission logic belongs in a dedicated `useRunClubSignup` hook, keeping the form component declarative. Confetti fires once on the client side using `canvas-confetti` via a simple imperative call inside the success handler — no React state needed for the confetti itself.

**Primary recommendation:** Mirror `AboutPage.tsx` structure exactly. Keep form state with `useState`. Put all async/Supabase logic in `src/hooks/useRunClubSignup.ts`. Fire confetti imperatively from the hook's success path. The only files that need modification in the existing codebase are `AppRouter.tsx` (one route line) and `Navigation.tsx` (one link object).

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| NAV-01 | Community page accessible from site navigation (desktop and mobile) | Navigation.tsx `links` array drives both desktop and mobile menus — add one entry |
| NAV-02 | `/community` route registered in React Router | AppRouter.tsx `<Routes>` block — add one `<Route path="/community" element={<CommunityPage />} />` |
| PAGE-01 | Run club intro section above the signup form | Card-based `motion.div` pattern from AboutPage; approved copy is in STATE.md |
| FORM-01 | Form collects name (required), email (required), contact_consent checkbox | Controlled form with `useState`; `type="email"` for email, `type="checkbox"` for consent |
| FORM-02 | Submit button disables and shows loading state during submission | `disabled={status === 'loading'}` on button; visual indicator (spinner text or opacity) |
| FORM-03 | Inline success confirmation displayed after successful signup | Replace form with success card when `status === 'success'`; use `AnimatePresence` |
| FORM-04 | Confetti animation plays on successful signup | `canvas-confetti` imperative call inside hook on success path |
| FORM-05 | Friendly error messages for duplicate email and network failures | Map `error.code === '23505'` to "already signed up" message; generic fallback for others |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react + react-dom | 18.3.1 (installed) | Component state, controlled form | Already in project; `useState` sufficient for 3-field form |
| react-router-dom | 7.10.1 (installed) | Route registration, `<Link>` in nav | Already in project; config-based routing in `AppRouter.tsx` |
| framer-motion | 12.23.24 (installed) | Page entrance animations, `AnimatePresence` for form/success transition | Already used in all pages; follow existing `whileInView` patterns |
| @supabase/supabase-js | 2.98.0 (installed) | Database insert via existing client | Already initialized at `src/lib/supabase.ts` |
| canvas-confetti | 1.9.4 (installed) | Confetti animation on signup success | Already in `dependencies` in package.json |
| tailwindcss | 3.4.18 (installed) | Styling with bao-* brand theme | All existing pages use Tailwind utilities exclusively |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @types/canvas-confetti | 1.9.0 (NOT installed) | TypeScript types for canvas-confetti | Required as devDependency — canvas-confetti ships no bundled types |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `useState` for form | react-hook-form + zod | RHF adds ~25KB; warranted at 10+ fields, not for 3 fields |
| Imperative confetti call | React component wrapper for confetti | Unnecessary abstraction; confetti fires once on an event |
| Inline success state | Route redirect to `/community/success` | Redirect loses form context; inline state is simpler and matches site pattern |

**Installation (devDependency only):**
```bash
npm install --save-dev @types/canvas-confetti
```

No other installations needed.

## Architecture Patterns

### Recommended Project Structure (new files)
```
src/
├── hooks/
│   └── useRunClubSignup.ts     # Supabase submit logic, status state machine
├── pages/
│   └── CommunityPage.tsx       # Page shell — mirrors AboutPage.tsx exactly
└── components/
    └── community/
        └── RunClubSignupForm.tsx  # Controlled form UI; delegates to hook
```

**Modified files (minimal surface area):**
```
src/AppRouter.tsx               # +1 import, +1 <Route>
src/components/layout/Navigation.tsx  # +1 object in `links` array
```

### Pattern 1: Route Registration (NAV-02)

**What:** Add the `/community` route inside the `<Routes>` block in `AppRouter.tsx`.
**When to use:** Once, alongside existing route definitions.
**Example:**
```typescript
// src/AppRouter.tsx — add import and route
import CommunityPage from './pages/CommunityPage';

// Inside <Routes>:
<Route path="/" element={<HomePage />} />
<Route path="/about" element={<AboutPage />} />
<Route path="/location" element={<LocationPage />} />
<Route path="/community" element={<CommunityPage />} />
```

### Pattern 2: Navigation Link (NAV-01)

**What:** Add Community to the `links` array in `Navigation.tsx`. Both desktop and mobile menus are generated from this same array — one change covers both.
**Example:**
```typescript
// src/components/layout/Navigation.tsx
const links = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/location', label: 'Location' },
  { path: '/community', label: 'Community' },  // add this
];
```

The active underline animation (`layoutId="underline"`) and mobile close-on-click behavior are already handled by the existing rendering loop — no additional changes.

### Pattern 3: Page Shell (PAGE-01)

**What:** `CommunityPage.tsx` mirrors the structure of `AboutPage.tsx` exactly.
**Example:**
```typescript
// src/pages/CommunityPage.tsx
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import Footer from '../components/layout/Footer';
import RunClubSignupForm from '../components/community/RunClubSignupForm';

export default function CommunityPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  return (
    <div className="min-h-screen bg-bao-golden px-6 pt-24 pb-8 w-full max-w-full overflow-x-hidden">
      <div className="max-w-4xl mx-auto w-full">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-white font-display font-bold text-5xl sm:text-6xl md:text-7xl mb-4">
            Run Club
          </h1>
          <p className="text-white/80 text-xl">
            Lee's Run Club: Bao Runners Edition
          </p>
        </motion.div>

        <div className="space-y-8">
          {/* Intro section card (PAGE-01) */}
          <motion.div
            className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Approved blurb from STATE.md goes here */}
          </motion.div>

          {/* Signup form card */}
          <motion.div
            className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <RunClubSignupForm />
          </motion.div>
        </div>
        <Footer className="mt-8" />
      </div>
    </div>
  );
}
```

### Pattern 4: Submission Hook — Status State Machine (FORM-01 through FORM-05)

**What:** `useRunClubSignup` owns all Supabase logic and the submission status. The form component only calls `submit(fields)` and reads `status` and `errorMessage`.
**Status values:** `'idle' | 'loading' | 'success' | 'error'`
**Example:**
```typescript
// src/hooks/useRunClubSignup.ts
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import confetti from 'canvas-confetti';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface SignupFields {
  name: string;
  email: string;
  contact_consent: boolean;
}

export function useRunClubSignup() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const submit = async (fields: SignupFields) => {
    setStatus('loading');
    setErrorMessage('');

    const { error } = await supabase
      .from('run_club_signups')
      .insert({
        name: fields.name,
        email: fields.email,
        contact_consent: fields.contact_consent,
      });

    if (!error) {
      setStatus('success');
      // Fire confetti on success (FORM-04)
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#E8B84D', '#F5CF6B', '#ffffff'],
      });
      return;
    }

    // Map known error codes to friendly messages (FORM-05)
    if (error.code === '23505') {
      setErrorMessage("You're already signed up! We'll see you on the 29th.");
    } else {
      setErrorMessage('Something went wrong. Please try again in a moment.');
    }
    setStatus('error');
  };

  return { status, errorMessage, submit };
}
```

### Pattern 5: Controlled Form with Success Swap (FORM-01 through FORM-03)

**What:** Form uses `useState` for field values. On `status === 'success'`, `AnimatePresence` replaces the form with a success card.
**Example:**
```typescript
// src/components/community/RunClubSignupForm.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRunClubSignup } from '../../hooks/useRunClubSignup';

export default function RunClubSignupForm() {
  const { status, errorMessage, submit } = useRunClubSignup();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactConsent, setContactConsent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submit({ name, email, contact_consent: contactConsent });
  };

  return (
    <AnimatePresence mode="wait">
      {status === 'success' ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8"
        >
          <h3 className="text-white font-display font-bold text-3xl mb-4">
            You're in!
          </h3>
          <p className="text-white/80 text-lg">
            See you Sunday, 29 March at 9:30. Free bao awaits!
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Name field */}
          <div>
            <label className="block text-white font-medium mb-2">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20
                         text-white placeholder-white/50 focus:outline-none focus:border-white/60"
              placeholder="Your name"
            />
          </div>

          {/* Email field */}
          <div>
            <label className="block text-white font-medium mb-2">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20
                         text-white placeholder-white/50 focus:outline-none focus:border-white/60"
              placeholder="your@email.com"
            />
          </div>

          {/* Contact consent checkbox */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="contact_consent"
              checked={contactConsent}
              onChange={(e) => setContactConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-white"
            />
            <label htmlFor="contact_consent" className="text-white/80 text-sm leading-relaxed">
              Can we contact you about future events?
            </label>
          </div>

          {/* Error message (FORM-05) */}
          {status === 'error' && (
            <p className="text-white/90 bg-white/10 rounded-2xl px-4 py-3 text-sm">
              {errorMessage}
            </p>
          )}

          {/* Submit button (FORM-02) */}
          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full px-6 py-4 bg-white rounded-full text-bao-golden-dark font-bold
                       text-lg hover:scale-105 transition-transform disabled:opacity-60
                       disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {status === 'loading' ? 'Signing up...' : 'Sign Me Up'}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
```

### Anti-Patterns to Avoid

- **Chaining `.select()` after `.insert()`:** With INSERT-only RLS, this causes a permission error. Use `const { error } = await supabase.from(...).insert(...)` and check `!error` for success.
- **Checking `if (data)` for success:** `data` is null when no SELECT policy exists, even after a successful insert. Always check `if (!error)`.
- **Resetting the form on error:** Preserve field values when `status === 'error'` so the user can correct and retry without retyping.
- **Not disabling the button on `loading`:** Without this gate, fast double-clicks can trigger two concurrent submits. The DB UNIQUE constraint is a backstop but the UX should prevent it first.
- **Exposing raw Supabase error messages:** `error.message` contains Postgres internals. Always map to user-friendly strings.
- **Using `import.meta.env.DEV` console.log in production:** Existing convention wraps dev logs in `if (import.meta.env.DEV)`. Follow this for any debug logging in the hook.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Confetti animation | Custom CSS particle system | `canvas-confetti` | Already installed; handles physics, colors, spread, browser compat |
| Duplicate email detection | SELECT before INSERT | DB UNIQUE constraint + error code 23505 | Atomic; no race condition; already in place from Phase 1 |
| Form animation between states | CSS transitions | Framer Motion `AnimatePresence` | Already imported; handles mount/unmount transitions cleanly |
| Responsive form layout | Custom flex/grid | Tailwind utilities | All existing pages use Tailwind; consistent breakpoints |

**Key insight:** `canvas-confetti` fires imperatively — no React wrapper needed. Call it directly in the hook's success branch. The site already imports Framer Motion; use `AnimatePresence` for the form-to-success swap rather than a raw conditional render.

## Common Pitfalls

### Pitfall 1: `.select()` Chaining After `.insert()` — Inherited from Phase 1
**What goes wrong:** Insert appears to fail with an RLS permission error despite Phase 1 setup being correct.
**Why it happens:** Chaining `.select()` triggers a SELECT which the anon role cannot perform (no SELECT policy).
**How to avoid:** `const { error } = await supabase.from('run_club_signups').insert({...})` — nothing else chained.
**Warning signs:** Error message references "row-level security" or "permission denied" on what should be a valid insert.

### Pitfall 2: Success Check on `data` Instead of `!error`
**What goes wrong:** Form shows an error state or never transitions to success even after a valid insert lands in the DB.
**Why it happens:** `data` is `null` (not the inserted row) when no SELECT policy exists. Checking `if (data)` fails.
**How to avoid:** Always `if (!error)` to branch success.
**Warning signs:** Supabase Table Editor shows the row was inserted, but the UI shows the error state.

### Pitfall 3: TypeScript Error on `canvas-confetti` Import
**What goes wrong:** TypeScript reports "Could not find a declaration file for module 'canvas-confetti'".
**Why it happens:** `canvas-confetti` 1.9.4 ships no bundled `.d.ts` files; `@types/canvas-confetti` is not installed.
**How to avoid:** Install `@types/canvas-confetti` as a devDependency before writing the import.
**Warning signs:** Red squiggly under `import confetti from 'canvas-confetti'`; build fails on type check.

### Pitfall 4: Mobile Menu Stays Open After Navigation
**What goes wrong:** User taps "Community" on mobile, the page navigates, but the menu remains open overlaying the page content.
**Why it happens:** The existing `onClick={() => setMobileMenuOpen(false)}` handler is already on every `Link` in the mobile menu. Adding the Community link to the same `links` array means the map renders the close handler automatically — this pitfall only occurs if the Community link is added outside the `links` array map.
**How to avoid:** Add Community to the `links` array, not as a standalone `<Link>` element outside the map.
**Warning signs:** Mobile nav doesn't close after tapping Community link.

### Pitfall 5: Form Cleared on Error — User Must Retype
**What goes wrong:** After a network error, the form fields are blank and the user must fill everything in again.
**Why it happens:** Setting status to `'error'` while also resetting `name`, `email`, `contactConsent` state.
**How to avoid:** Only set `status` and `errorMessage` on error. Never reset field state on error path.
**Warning signs:** Error message appears but input fields are empty.

### Pitfall 6: Confetti on Every Re-Render
**What goes wrong:** Confetti fires multiple times (on every status check/re-render).
**Why it happens:** Calling `confetti()` inside a `useEffect` with `[status]` dependency or inside render logic.
**How to avoid:** Call `confetti()` once, directly inside the `submit` function's success branch (imperative call, not declarative). The hook's `submit` function runs once per call — no double-fire risk.
**Warning signs:** Multiple confetti bursts for a single submission.

## Code Examples

Verified patterns from direct codebase inspection:

### Existing Page Structure (reference)
```typescript
// Source: /Users/vincent/holeebao/src/pages/AboutPage.tsx (direct read, 2026-03-06)
// Top-level page div — replicate exactly
<div className="min-h-screen bg-bao-golden px-6 pt-24 pb-8 w-full max-w-full overflow-x-hidden">
  <div className="max-w-4xl mx-auto w-full">
    {/* content */}
    <Footer className="mt-8" />
  </div>
</div>
```

### Existing Framer Motion Card Pattern (reference)
```typescript
// Source: /Users/vincent/holeebao/src/pages/AboutPage.tsx (direct read, 2026-03-06)
<motion.div
  className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20"
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.8, delay: 0.2 }}
>
  {/* card content */}
</motion.div>
```

### Navigation Links Array (reference — shows exactly where to add)
```typescript
// Source: /Users/vincent/holeebao/src/components/layout/Navigation.tsx (direct read, 2026-03-06)
const links = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/location', label: 'Location' },
  // ADD: { path: '/community', label: 'Community' },
];
```

### Supabase Insert Pattern (do NOT chain .select())
```typescript
// Source: Phase 1 RESEARCH.md + Supabase JS reference
// https://supabase.com/docs/reference/javascript/insert
const { error } = await supabase
  .from('run_club_signups')
  .insert({
    name: fields.name,
    email: fields.email,
    contact_consent: fields.contact_consent,
  });

if (!error) {
  // success
} else if (error.code === '23505') {
  // duplicate email
} else {
  // generic error
}
```

### canvas-confetti Imperative Call
```typescript
// Source: canvas-confetti README — https://github.com/catdad/canvas-confetti
import confetti from 'canvas-confetti';

// On-brand golden burst for Holee Bao
confetti({
  particleCount: 120,
  spread: 80,
  origin: { y: 0.6 },
  colors: ['#E8B84D', '#F5CF6B', '#D4A03A', '#ffffff'],
});
```

### Brand Colors Quick Reference
```
// Source: /Users/vincent/holeebao/tailwind.config.js (direct read, 2026-03-06)
bao-golden:       #E8B84D   (primary brand; page background)
bao-golden-light: #F5CF6B   (highlight)
bao-golden-dark:  #D4A03A   (dark accent; used for button text on white bg)
bao-white:        #FAFAFA
bao-cream:        #F5F1E8

// Existing Tailwind patterns from pages:
text-white                        // primary text on golden bg
text-white/80                     // secondary text
text-white/70                     // muted text (card descriptions)
text-white/60                     // very muted
bg-white/10 border border-white/20  // card background
bg-white/5  border border-white/10  // inner card (FeatureCard)
rounded-3xl                       // card corner radius
rounded-2xl                       // inner card corner radius
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `returning: 'minimal'` in `.insert()` | Omit `.select()` entirely | supabase-js v2 (2022) | The `returning` option does not exist in v2. Bare `.insert()` with no chaining is correct. |
| Global state manager for form | `useState` local state | Ongoing (React 18+) | For single-page forms, local state is correct; no Redux/Zustand needed |
| Separate success route | Inline success state with `AnimatePresence` | Site convention | Matches existing SPA approach; no route change needed for a form confirmation |

## Open Questions

1. **`contact_consent DEFAULT false` — send the field or omit it when unchecked?**
   - What we know: DB column has `DEFAULT false`; STATE.md confirms "signup form can omit the field when unchecked; DB handles it"
   - Recommendation: Always send the field explicitly (`contact_consent: contactConsent`) regardless of value. Explicit is clearer and avoids any future DEFAULT change from silently affecting behavior.

2. **Should the Community nav link appear before or after Location?**
   - What we know: Current order is Home, About, Location. No requirement specifies position.
   - Recommendation: Add Community after Location. It's a new section, less core than restaurant info.

3. **Confetti colors — full brand palette or subset?**
   - What we know: Brand colors are `#E8B84D`, `#F5CF6B`, `#D4A03A`, white. White is already used on the page.
   - Recommendation: Use the full bao-golden palette plus white — matches page aesthetic and looks festive without clashing.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Playwright 1.57.0 (installed as devDependency) |
| Config file | None — Wave 0 gap |
| Quick run command | `npx playwright test --reporter=line` (after config created) |
| Full suite command | `npx playwright test` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| NAV-01 | Community link visible in desktop nav | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "nav"` | ❌ Wave 0 |
| NAV-01 | Community link visible and tappable in mobile nav | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "mobile nav"` | ❌ Wave 0 |
| NAV-02 | `/community` route renders CommunityPage | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "route"` | ❌ Wave 0 |
| PAGE-01 | Intro section visible above form | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "intro"` | ❌ Wave 0 |
| FORM-01 | Name, email fields and checkbox present | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "fields"` | ❌ Wave 0 |
| FORM-02 | Button disabled during submission (loading state) | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "loading"` | ❌ Wave 0 |
| FORM-03 | Success confirmation shown after valid submit | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "success"` | ❌ Wave 0 |
| FORM-04 | Confetti fires on success | manual-only | Visual inspection — Playwright cannot assert canvas particle state | N/A |
| FORM-05 | Duplicate email shows friendly message | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "duplicate"` | ❌ Wave 0 |
| FORM-05 | Generic error message for network failure | E2E | `npx playwright test tests/e2e/community.spec.ts --grep "network error"` | ❌ Wave 0 |

**FORM-04 justification for manual-only:** `canvas-confetti` draws to a canvas element using an imperative animation loop. Playwright cannot introspect canvas pixel state to assert confetti particles appeared. Verify visually after a test submit.

### Sampling Rate
- **Per task commit:** `npx playwright test tests/e2e/community.spec.ts --reporter=line`
- **Per wave merge:** Full `npx playwright test`
- **Phase gate:** All E2E tests green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `playwright.config.ts` — Framework config; baseURL, project (chromium), testDir
- [ ] `tests/e2e/community.spec.ts` — All NAV, PAGE, and FORM E2E tests listed above
- [ ] `@types/canvas-confetti` install — `npm install --save-dev @types/canvas-confetti`

**Wave 0 playwright.config.ts minimum:**
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://localhost:5173',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
```

## Sources

### Primary (HIGH confidence)
- `/Users/vincent/holeebao/src/AppRouter.tsx` — direct codebase read; confirmed config-based routing, route registration pattern, `<Routes>` structure
- `/Users/vincent/holeebao/src/components/layout/Navigation.tsx` — direct codebase read; confirmed `links` array drives both desktop and mobile, `onClick` close handler in mobile
- `/Users/vincent/holeebao/src/pages/AboutPage.tsx` — direct codebase read; confirmed page shell pattern, motion.div card pattern, Footer usage
- `/Users/vincent/holeebao/src/pages/LocationPage.tsx` — direct codebase read; confirmed pattern consistency across pages
- `/Users/vincent/holeebao/tailwind.config.js` — direct codebase read; confirmed exact bao-* color hex values and custom animation names
- `/Users/vincent/holeebao/src/lib/supabase.ts` — direct codebase read; confirmed client export, no changes needed
- `/Users/vincent/holeebao/package.json` — direct codebase read; confirmed canvas-confetti 1.9.4 in dependencies, playwright in devDependencies
- Phase 1 RESEARCH.md — confirmed Supabase insert pattern, `.select()` prohibition, error code 23505
- [Supabase JS insert reference](https://supabase.com/docs/reference/javascript/insert) — v2 insert API, error shape

### Secondary (MEDIUM confidence)
- `npm view @types/canvas-confetti` — confirmed package exists at version 1.9.0; not yet installed in project
- [canvas-confetti GitHub README](https://github.com/catdad/canvas-confetti) — API options (`particleCount`, `spread`, `origin`, `colors`)

### Tertiary (LOW confidence)
- None — all critical claims verified against codebase or official sources.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages confirmed from direct `package.json` read; versions exact
- Architecture: HIGH — all patterns confirmed from direct reads of `AboutPage.tsx`, `Navigation.tsx`, `AppRouter.tsx`
- Supabase insert pattern: HIGH — verified in Phase 1 research against official docs; no changes to pattern
- canvas-confetti TypeScript setup: HIGH — confirmed no bundled types via package inspection; `@types/canvas-confetti` existence confirmed via npm
- Playwright gaps: HIGH — confirmed zero config files and zero test files via glob search
- Pitfalls: HIGH — all critical pitfalls inherited from Phase 1 research (verified) plus codebase-specific issues found in direct reads

**Research date:** 2026-03-06
**Valid until:** 2026-06-06 (stable stack; Supabase JS v2 API is stable; React Router 7 config is stable)
