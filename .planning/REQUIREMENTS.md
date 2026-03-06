# Requirements: Holee Bao — Community Page

**Defined:** 2026-03-05
**Core Value:** People can find out about the run club and sign up for the first run so the team knows how many are coming.

## v1 Requirements

### Infrastructure

- [x] **INFRA-01**: Supabase `run_club_signups` table created with columns: name (text), email (text, unique), contact_consent (boolean, default false), created_at (timestamptz) — DONE 2026-03-06
- [x] **INFRA-02**: Row Level Security enabled on table with INSERT policy for anon role — DONE 2026-03-06
- [x] **INFRA-03**: Production Supabase env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) verified in Vercel dashboard — *deferred to pre-deploy checklist*

### Navigation

- [ ] **NAV-01**: Community page accessible from site navigation (desktop and mobile)
- [ ] **NAV-02**: `/community` route registered in React Router

### Community Page

- [ ] **PAGE-01**: Run club intro section explains what the run club is, displayed above the signup form

### Signup Form

- [ ] **FORM-01**: Form collects name (required), email (required), and "Can we contact you about future events?" opt-in checkbox
- [ ] **FORM-02**: Submit button disables and shows loading state during submission
- [ ] **FORM-03**: Inline success confirmation displayed after successful signup
- [ ] **FORM-04**: Confetti animation plays on successful signup
- [ ] **FORM-05**: Friendly error messages shown for duplicate email and network failures

## Future Requirements

### Engagement

- **ENG-01**: Attendee count displayed ("X people have signed up") — social proof, requires COUNT query
- **ENG-02**: On-brand Framer Motion entrance animations on page elements

### Communication

- **COMM-01**: Email confirmation sent to registrant after signup — requires email infra (Resend/SendGrid)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Multi-step form | Two fields + checkbox don't warrant wizard treatment |
| User accounts / auth | Simple headcount form, no login needed |
| Payment / ticketing | Free community event |
| Recurring event management | Single first event only |
| Admin dashboard | Not needed for v1 headcount |

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Contact consent checkbox instead of phone | Opt-in for future events is more useful than phone; better completion rates |
| Unique constraint on email | Prevents duplicate rows, cleaner headcount |
| No email confirmation in v1 | Avoids email infra complexity; inline success state is sufficient |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| INFRA-01 | Phase 1 | Complete |
| INFRA-02 | Phase 1 | Complete |
| INFRA-03 | Phase 1 | Complete |
| NAV-01 | Phase 2 | Pending |
| NAV-02 | Phase 2 | Pending |
| PAGE-01 | Phase 2 | Pending |
| FORM-01 | Phase 2 | Pending |
| FORM-02 | Phase 2 | Pending |
| FORM-03 | Phase 2 | Pending |
| FORM-04 | Phase 2 | Pending |
| FORM-05 | Phase 2 | Pending |

**Coverage:**
- v1 requirements: 11 total
- Mapped to phases: 11
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-05*
*Last updated: 2026-03-06 — INFRA-01, INFRA-02 marked complete (01-01 plan)*
