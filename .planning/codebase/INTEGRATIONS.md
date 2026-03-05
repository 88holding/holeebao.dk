# External Integrations

**Analysis Date:** 2026-03-05

## APIs & External Services

**Location Services:**
- Google Maps API - Location embedding and map search links
  - Usage: Location search URLs in `src/pages/HomePage.tsx` (line 264), `src/pages/LocationPage.tsx` (line 102)
  - No SDK integration, direct URL construction

**Social Media:**
- Instagram - Social media link and follow CTA
  - URL: `https://www.instagram.com/holeebao.cph/`
  - Implementation: Direct link in `src/App.tsx` (line 168)

## Data Storage

**Databases:**
- Supabase (PostgreSQL-based backend)
  - Connection: Environment variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
  - Client: `@supabase/supabase-js` 2.98.0
  - Implementation: `src/lib/supabase.ts`
  - Initialization: `createClient(supabaseUrl, supabaseAnonKey)`

**File Storage:**
- Local filesystem only
- Image assets served from `/public/assets/` (e.g., `steamer_holeebao_v1.png`)

**Caching:**
- Netlify cache control headers configured for immutable assets (`max-age=31536000`)
- No explicit caching solution (CDN via Netlify/Vercel)

## Authentication & Identity

**Auth Provider:**
- Supabase Authentication
  - Implementation: Available via `src/lib/supabase.ts` client
  - Method: Anonymous key-based access (public read-only use case)
  - No custom auth implementation detected

## Monitoring & Observability

**Error Tracking:**
- Error Boundary component: `src/components/layout/ErrorBoundary.tsx`
- No external error tracking service integrated (e.g., Sentry not detected)

**Analytics:**
- Vercel Analytics - `@vercel/analytics` 1.6.1
  - Implementation: React wrapper in `src/main.tsx` (line 4)
  - Component: `<Analytics />` mounted in root React tree (line 16)
  - Purpose: Monitor page views, user engagement, performance metrics

**Logs:**
- Console logging with production console dropping via Terser
- No external log aggregation service detected

## CI/CD & Deployment

**Hosting:**
- Primary: Vercel
  - Configuration: `vercel.json` with SPA rewrite rules
  - Automatic deployments from git
- Secondary: Netlify
  - Configuration: `netlify.toml` with build settings
  - Build command: `npm run build`
  - Publish directory: `dist` (Vite build output)

**CI Pipeline:**
- Not detected - Likely using Vercel or Netlify's native CI integration
- GitHub Actions not configured
- No standalone CI/CD config file

**Build Output:**
- Static site generation via Vite
- Output: `/dist` directory containing minified assets

## Environment Configuration

**Required env vars:**
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous API key
- `.env` file present in project root (contents not readable - environment-specific)

**Secrets location:**
- `.env` file in project root
- Environment variables managed per deployment platform (Vercel/Netlify dashboard)

## Webhooks & Callbacks

**Incoming:**
- None detected

**Outgoing:**
- None detected
- Vercel Analytics sends data to Vercel infrastructure (transparent)

## Security Configuration

**Headers (Netlify):**
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: disables geolocation, microphone, camera

**Headers (Vite Dev Server):**
- Same security headers configured via custom middleware in `vite.config.js`

**CSP:**
- Not explicitly configured

## Rate Limiting

- Not configured
- Supabase APIs subject to default Supabase rate limiting

---

*Integration audit: 2026-03-05*
