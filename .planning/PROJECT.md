# Holee Bao — Community Page

## Current Milestone: v1.0 Run Club Launch

**Goal:** Build a community page with run club introduction and event signup so people can find out about the run club and register for the first run.

**Target features:**
- Community page accessible from site navigation
- Run club intro section
- Signup form (name, email, phone) stored in Supabase
- Post-signup confirmation

## What This Is

A new community page for the Holee Bao restaurant website, starting with a run club introduction and event signup form. This is the first step toward building community engagement beyond the restaurant itself. The page lets visitors learn about the Holee Bao run club and sign up for the inaugural run.

## Core Value

People can find out about the run club and sign up for the first run so the team knows how many are coming.

## Requirements

### Validated

- ✓ Restaurant website with homepage, about, and location pages — existing
- ✓ React SPA with client-side routing (React Router v7) — existing
- ✓ Tailwind CSS styling with custom Holee Bao brand theme — existing
- ✓ Framer Motion animations and visual effects — existing
- ✓ Supabase client initialized (not yet actively used) — existing
- ✓ Vercel deployment pipeline — existing

### Active

- [ ] Community page accessible from site navigation
- [ ] Run club introduction section with description of what it is
- [ ] Signup form for first run event (name, email, phone — lightweight headcount)
- [ ] Signup data stored in Supabase database
- [ ] Confirmation shown after successful signup

### Out of Scope

- Recurring event management — this is a single first event
- User accounts or authentication — just a simple form
- Email notifications on signup — not needed for v1
- Payment or ticketing — free community event
- Multiple community sections — just run club for now

## Context

- Holee Bao is a sister restaurant to Lee's Kitchen
- The site is a polished brochure-style SPA with heavy animation (Framer Motion, WebGL effects, GSAP)
- Supabase is already configured with env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) but not actively used in components yet — this will be the first real use
- Custom brand theme: bao-golden colors, Vrau Loux fonts, warm aesthetic
- Design should stay consistent with existing site but can bring a slightly energetic feel for run club
- Work should happen on a new git branch

## Constraints

- **Tech stack**: Must use existing stack (React, Tailwind, Framer Motion, Supabase)
- **Simplicity**: Signup form is intentionally minimal — just need headcount
- **Branch**: All work on a feature branch, not main

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use Supabase for signup storage | Already configured in project, simplest path | — Pending |
| Minimal form fields (name, email, phone) | Goal is headcount, not detailed profiles | — Pending |
| Single community page (not section on homepage) | Dedicated page allows room to grow later | — Pending |

---
*Last updated: 2026-03-05 after milestone v1.0 started*
