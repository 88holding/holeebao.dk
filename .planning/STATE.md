---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: completed
last_updated: "2026-03-06T14:56:08.001Z"
last_activity: 2026-03-06 — 01-01 Supabase table + RLS applied and verified
progress:
  total_phases: 2
  completed_phases: 1
  total_plans: 1
  completed_plans: 1
---

# State: Holee Bao — Community Page

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-05)

**Core value:** People can find out about the run club and sign up for the first run so the team knows how many are coming.
**Current focus:** Milestone v1.0 — Run Club Launch

## Current Position

Phase: 01-infrastructure (complete)
Plan: 01-01 complete — next: 02-community-page / plan 01
Status: Phase 1 complete, ready for Phase 2
Last activity: 2026-03-06 — 01-01 Supabase table + RLS applied and verified

## Accumulated Context

### Event Details (Lee's Run Club: Bao Runners Edition)
- **Date:** Sun, 29 March 2026, 10:00–11:00 (meet at 9:30 for warm-up)
- **Location:** Ho Lee Bao, Åboulevard 7, 1635 København
- **Route:** ~6 km around Søerne, beginner-friendly/social pace
- **Perks:** Free bao for all participants; T-shirt prize draw at the end
- **Bag drop available.** No toilets on-site.
- **Signup required** so they know how many baos to prepare

### Signup Form Fields
- Name (required)
- Email (required)
- "Can we contact you about future events?" — opt-in checkbox

### Approved Blurb (for page copy)
> Lee's Run Club: Bao Runners Edition
> From the owners of Lee's Kitchen and Ho Lee Bao: Join us for our very first social run! We start and end at Ho Lee Bao, with a free bao to end it off.
> We'll meet at 9:30 for a quick warm-up, then run ~6 km around Søerne. When we return, everyone can enjoy a free bao and chat with fellow runners. Bonus: one lucky participant wins a free Lee's Kitchen T-shirt.
>
> **Practical info:** Start/finish: Ho Lee Bao, Åboulevard 7 · Distance: ~6 km · Pace: social/beginner-friendly · Bag drop available · Sign up required

### Database Schema (live in Supabase — gfwqwdxnpgsuepuulcad)
Table: `public.run_club_signups`
- `id` — bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY
- `name` — text NOT NULL
- `email` — text NOT NULL UNIQUE
- `contact_consent` — boolean NOT NULL DEFAULT false
- `created_at` — timestamptz NOT NULL DEFAULT now()

RLS: enabled. Policy: `allow_anon_insert` — FOR INSERT TO anon WITH CHECK (true). No SELECT/UPDATE/DELETE for anon.

Phase 2 forms use: `supabase.from('run_club_signups').insert({ name, email, contact_consent })`

## Decisions

- **email UNIQUE at DB level** — prevents duplicate signups atomically, no application-layer deduplication needed (2026-03-06, 01-01)
- **No SELECT policy for anon** — table is intentionally write-only for public; service role reads used for admin access (2026-03-06, 01-01)
- **contact_consent DEFAULT false** — signup form can omit the field when unchecked; DB handles it (2026-03-06, 01-01)
- **WITH CHECK (true) on INSERT policy** — any row content allowed for anon; the TO anon clause is the security constraint (2026-03-06, 01-01)

## Blockers

(None)
