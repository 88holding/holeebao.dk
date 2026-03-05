# Requirements: Holee Bao — Community Page

**Defined:** 2026-03-05
**Core Value:** People can find out about the run club and sign up for the first run so the team knows how many are coming.

## v1 Requirements

### Infrastructure

- [ ] **INFRA-01**: Supabase `run_club_signups` table created with columns: name (text), email (text, unique), phone (text, nullable), created_at (timestamptz)
- [ ] **INFRA-02**: Row Level Security enabled on table with INSERT policy for anon role
- [ ] **INFRA-03**: Production Supabase env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) verified in Vercel dashboard

### Navigation

- [ ] **NAV-01**: Community page accessible from site navigation (desktop and mobile)
- [ ] **NAV-02**: `/community` route registered in React Router

### Community Page

- [ ] **PAGE-01**: Run club intro section explains what the run club is, displayed above the signup form

### Signup Form

- [ ] **FORM-01**: Form collects name (required), email (required), and phone (optional)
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
| Multi-step form | Three fields don't warrant wizard treatment |
| User accounts / auth | Simple headcount form, no login needed |
| Payment / ticketing | Free community event |
| Recurring event management | Single first event only |
| Admin dashboard | Not needed for v1 headcount |

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Phone field is optional | Better completion rates; still useful if provided |
| Unique constraint on email | Prevents duplicate rows, cleaner headcount |
| No email confirmation in v1 | Avoids email infra complexity; inline success state is sufficient |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| INFRA-01 | Phase 1 | Pending |
| INFRA-02 | Phase 1 | Pending |
| INFRA-03 | Phase 1 | Pending |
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
*Last updated: 2026-03-05 after initial definition*
