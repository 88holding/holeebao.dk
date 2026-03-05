# Feature Research

**Domain:** Community event signup page — local fitness / run club
**Researched:** 2026-03-05
**Confidence:** HIGH (core UX patterns well-established; fitness-specific patterns MEDIUM)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = page feels broken or untrustworthy.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Visible event details above the form | Users need date, time, location before they commit to signing up — vague details kill conversions | LOW | Name of run, date, start time, meeting point at minimum |
| Name + email fields | Minimum viable identity for any signup — phone is additive but not required to feel complete | LOW | Three fields (name, email, phone) is still minimal; phone optional is a UX improvement but project spec keeps it required |
| Submit button with loading state | Without a loading indicator, users re-submit thinking nothing happened — causes duplicate entries | LOW | Disable button on submit, show spinner or "Signing up..." text |
| Inline success confirmation | After submit, users need immediate confirmation the action worked — redirect or page reload without feedback feels broken | LOW | Inline state change (form replaced by success message) is the right pattern here; no email confirmation needed for v1 |
| Error state on failure | Network errors or Supabase failures happen; silent failure is the worst UX outcome | LOW | Catch async errors and show a human-readable message with retry option |
| Mobile-friendly layout | Over 64% of traffic is mobile; a form that requires pinch-zoom to fill out will lose signups | LOW | Single-column form, large tap targets, no tiny input labels |
| Clear call to action | One obvious primary button — "Join the Run" or "Sign Me Up" — not two competing CTAs | LOW | Avoid secondary distractions near the submit button |

### Differentiators (Competitive Advantage)

Features that align with Holee Bao's brand and could make the signup feel memorable rather than generic.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Brand-consistent success state with personality | Most confirmation screens are boilerplate; a warm, on-brand message ("You're in! See you at the start line.") reinforces Holee Bao's community feel | LOW | Copy and icon work only — no extra engineering |
| Run club intro section with clear "why join" framing | A bare form with no context converts worse than one preceded by a short, energetic pitch — also sets expectations about what the run club actually is | LOW | Two to three sentences + visual break before the form |
| Animated entrance matching site's Framer Motion style | Existing site uses heavy animation (Framer Motion, WebGL) — a static page would feel jarring; subtle scroll-triggered entrance on the intro and form maintains cohesion | MEDIUM | Framer Motion is already in the project; use existing patterns, don't invent new ones |
| Count/social proof ("X people have signed up") | Shows momentum, reduces hesitation — common on event pages | MEDIUM | Requires a Supabase COUNT query on page load; adds a real-time feel with minimal backend work; can be deferred |
| Headcount display for organizer (internal, not a user feature) | Supabase table makes it trivial to count registrations; useful for organizer planning even without an admin UI | LOW | Just a Supabase table + dashboard view; no frontend UI needed for v1 |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem helpful but add complexity without proportional value for this scope.

| Feature | Why Requested | Why Problematic | Alternative |
|----------|---------------|-----------------|-------------|
| Email confirmation on signup | Users expect confirmation emails from professional events | Requires email service setup (Resend, SendGrid, etc.) — out of scope per PROJECT.md; also requires CAN-SPAM compliance consideration | Show a prominent inline success state that clearly communicates "You're registered" — sets expectations without infra cost |
| Account creation / login | "Nice to manage your RSVP" | Adds auth infra, password recovery, sessions — massive scope increase for a headcount form | Simple form submission; no account needed for a free community event |
| Editable / cancellation flow | Users want to update their info or cancel | Requires token-based auth links in email (which requires email infra) or full user accounts | Not needed for v1 — if someone cancels they can just not show up; organizer uses Supabase dashboard to see attendance |
| Multiple event slots / capacity limits | "What if it fills up?" | Event management logic is a separate product — adds conditional form states, waitlists, admin controls | Single event, no capacity constraint for v1; can add in future if run club grows |
| Social sharing after signup | Grow the run club virally | Adds post-submission UI complexity; for a local restaurant run club, word-of-mouth > viral loops | Focus success state on clarity; add sharing as a v2 differentiator if needed |
| Real-time attendee list visible to public | Community transparency | Privacy concern — showing names publicly requires consent; adds complexity | Internal Supabase count is sufficient for organizer; optionally show aggregate count ("12 people signed up") |
| Multi-step form wizard | "Feels more polished" | Three fields do not warrant a multi-step form — adds clicks and cognitive load for zero benefit | Single-page form; multi-step only makes sense at 8+ fields |

## Feature Dependencies

```
Run Club Intro Section
    └──precedes──> Signup Form
                       └──requires──> Supabase table (registrations)
                       └──requires──> Submit loading state
                       └──requires──> Success confirmation state
                       └──requires──> Error state

Success confirmation state
    └──enhances──> Social proof count (optional)

Navigation link
    └──requires──> Community page route exists
```

### Dependency Notes

- **Intro section precedes form:** Users who see the form without context convert less — the intro section is not optional from a UX perspective even though it is just copy and layout.
- **Supabase table required before form works:** The table schema (name, email, phone, created_at) must exist before the form can submit. This is a one-time migration step.
- **Loading + error states required alongside submit:** These are not enhancements — a form without them is an incomplete implementation. They ship together.
- **Social proof count enhances success state:** Showing "You're one of N people signed up" on the success screen is low-cost and high-value, but it is additive and can be deferred.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to run the first event and know how many people are coming.

- [ ] Community page route (`/community`) with nav link — entry point
- [ ] Run club intro section (name, what it is, event date/time/location) — context before form
- [ ] Signup form: name, email, phone fields — headcount collection
- [ ] Form validation: required fields, valid email format — data quality
- [ ] Submit loading state (disabled button + visual indicator) — prevent duplicate submissions
- [ ] Supabase insert on submit — data persistence
- [ ] Inline success confirmation replacing form — clear user feedback
- [ ] Error state with retry — resilience against network failures
- [ ] Mobile-responsive layout — majority of traffic is mobile

### Add After Validation (v1.x)

Features to add once the first event runs and there is signal on whether the run club continues.

- [ ] Attendee count display ("N people signed up") — add when there are enough signups to create social proof (>5)
- [ ] Email confirmation — add when run club becomes recurring and organizer needs to communicate changes; requires email service setup
- [ ] Shareable link with pre-filled UTM — add when organizer wants to track signup sources

### Future Consideration (v2+)

Features to defer until run club has established cadence.

- [ ] Multiple event management — only relevant if run club runs regular events on a schedule
- [ ] RSVP editing / cancellation — only relevant if capacity constraints appear
- [ ] Attendee community features (comments, photos) — only if community engagement grows beyond signups
- [ ] Admin dashboard — only if managing via Supabase dashboard becomes insufficient

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Event details (date, time, location) | HIGH | LOW | P1 |
| Signup form (name, email, phone) | HIGH | LOW | P1 |
| Loading + success + error states | HIGH | LOW | P1 |
| Supabase persistence | HIGH | LOW | P1 |
| Mobile-responsive layout | HIGH | LOW | P1 |
| Run club intro section | HIGH | LOW | P1 |
| Framer Motion entrance animation | MEDIUM | LOW | P2 |
| Attendee count / social proof | MEDIUM | MEDIUM | P2 |
| Email confirmation | MEDIUM | HIGH | P3 |
| Cancellation / edit RSVP | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Eventbrite (full platform) | Linktree/Beacons (simple signup) | Our Approach |
|---------|---------------------------|----------------------------------|--------------|
| Form fields | Highly configurable | Minimal (email only typical) | Name + email + phone — slightly more than minimal, matches project spec |
| Confirmation | Email + ticket PDF | Inline message | Inline message; no email for v1 |
| Event details | Full event page | Minimal or none | Dedicated section above form — more context than Linktree, less overhead than Eventbrite |
| Mobile UX | Good | Excellent | Must match or exceed — single column, large targets |
| Brand feel | Generic | Generic | On-brand to Holee Bao — differentiating factor |
| Duplicate prevention | Server + client | Client only | Disable on submit + Supabase upsert by email (prevents true duplicates) |

## Sources

- [Event Registration Best Practices 2025 — Add to Calendar PRO](https://add-to-calendar-pro.com/articles/event-registration-best-practices) — MEDIUM confidence (practitioner guide, not academic)
- [Success Message UX Examples & Best Practices — Pencil & Paper](https://www.pencilandpaper.io/articles/success-ux) — MEDIUM confidence
- [8 Event Registration Best Practices — Cvent](https://www.cvent.com/en/blog/events/event-registration-examples) — MEDIUM confidence
- [UX Form Validation: Inline or After Submission — LogRocket](https://blog.logrocket.com/ux-design/ux-form-validation-inline-after-submission/) — MEDIUM confidence
- [Designing Confirmation Patterns — The UX Bit](https://designmybit.com/designing-success-part-2-dos-donts-and-use-cases-of-confirmation-patterns/) — MEDIUM confidence
- [Fitness Landing Page Patterns — Unbounce](https://unbounce.com/landing-page-examples/fitness/) — LOW confidence (marketing content, fitness-adjacent not run-club specific)
- [Prevent Double Form Submissions — OpenReplay](https://blog.openreplay.com/prevent-double-form-submissions/) — MEDIUM confidence

---
*Feature research for: Community event signup page — Holee Bao run club*
*Researched: 2026-03-05*
