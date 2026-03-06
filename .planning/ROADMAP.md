# Roadmap: Holee Bao — Community Page

**Milestone:** v1.0 Run Club Launch
**Goal:** Build a community page with run club introduction and event signup so people can find out about the run club and register for the first run.

---

## Phase 1: Infrastructure

**Goal:** Create and configure the Supabase database table for run club signups with proper security policies.

**Requirements:** INFRA-01, INFRA-02, INFRA-03

**Plans:** 1/1 plans complete

Plans:
- [x] 01-01-PLAN.md — Apply Supabase migration (run_club_signups table + RLS + anon INSERT policy) — COMPLETE 2026-03-06

### Plans

| Plan | Name | Wave |
|------|------|------|
| 01 | Supabase Table & RLS | 1 |

---

## Phase 2: Community Page

**Goal:** Build the community page with run club intro, signup form, navigation integration, and post-signup confirmation with confetti.

**Requirements:** NAV-01, NAV-02, PAGE-01, FORM-01, FORM-02, FORM-03, FORM-04, FORM-05

**Plans:** 3 plans

Plans:
- [ ] 02-01-PLAN.md — Playwright test infrastructure (Wave 0), CommunityPage shell, /community route, nav link (NAV-01, NAV-02, PAGE-01)
- [ ] 02-02-PLAN.md — useRunClubSignup hook + RunClubSignupForm controlled form with loading and error states (FORM-01, FORM-02, FORM-05)
- [ ] 02-03-PLAN.md — Confetti on success, success state wired, human visual checkpoint (FORM-03, FORM-04)

### Plans

| Plan | Name | Wave |
|------|------|------|
| 01 | Community Page & Navigation | 1 |
| 02 | Signup Form & Supabase Integration | 1 |
| 03 | Success State & Confetti | 2 |

---

*Created: 2026-03-06*
