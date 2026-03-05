# Codebase Concerns

**Analysis Date:** 2026-03-05

## Tech Debt

**Error Reporting Not Implemented:**
- Issue: Error boundary catches errors but doesn't report them to production monitoring service
- Files: `src/components/layout/ErrorBoundary.tsx` (line 27)
- Impact: Production errors go undetected and untracked. Silent failures can occur without visibility.
- Fix approach: Integrate Sentry, LogRocket, or similar error tracking service. Implement error reporting in `componentDidCatch` for production environment.

**Hardcoded Environment Variables in Code:**
- Issue: Supabase credentials are loaded directly in client code without validation
- Files: `src/lib/supabase.ts`
- Impact: No fallback handling if environment variables are missing at runtime. App will fail silently or show cryptic errors.
- Fix approach: Add validation and error handling for missing env vars. Consider lazy initialization with error boundary.

**Supabase Client Created But Never Used:**
- Issue: `src/lib/supabase.ts` exports a Supabase client that isn't referenced anywhere in the codebase
- Files: `src/lib/supabase.ts`, no imports found in src code
- Impact: Dead code indicates incomplete feature or abandoned functionality. Adds maintenance burden.
- Fix approach: Either remove unused client or document its intended use case. If database operations are needed, implement and test them.

**Magic Numbers Throughout Codebase:**
- Issue: Timing values, scroll thresholds, and animation parameters are scattered as hardcoded numbers
- Files: `src/App.tsx` (2500ms delay), `src/AppRouter.tsx` (multiple timing constants), `src/components/effects/Threads.tsx` (numerous shader parameters)
- Impact: Difficult to adjust animations globally, makes UI behavior inconsistent and fragile.
- Fix approach: Extract all magic numbers to a constants file: `src/config/constants.ts` or similar.

**Duplicate Scroll-to-Top Logic:**
- Issue: Scroll-to-top on route change is implemented identically in multiple places with redundant logic
- Files: `src/AppRouter.tsx` (lines 12-37), `src/pages/HomePage.tsx` (lines 14-18), `src/pages/LocationPage.tsx` (lines 61-65), `src/pages/archive/MenuPage.tsx` (lines 8-12)
- Impact: Maintenance burden, inconsistent behavior if one implementation is updated, unnecessary code duplication.
- Fix approach: Create a custom hook `useScrollToTop()` in `src/hooks/useScrollToTop.ts` and use throughout. Remove duplicate implementations from page components.

**Unsafe Type in Archived Component:**
- Issue: `any` type used in MenuPage component
- Files: `src/pages/archive/MenuPage.tsx` (line with `items: any[]`)
- Impact: Loss of type safety, harder to refactor, potential runtime errors.
- Fix approach: Even in archive/unused code, define proper types or remove component if truly obsolete.

## Performance Bottlenecks

**WebGL Threads Effect Not Optimized for All Devices:**
- Issue: Complex Perlin noise shader runs on home page with no device capability detection
- Files: `src/components/effects/Threads.tsx` (complex fragment shader with Perlin2D), `src/AppRouter.tsx` (line 68 pauses after scroll but always renders)
- Impact: Mobile devices and older browsers may experience lag, jank, or crashes. No graceful degradation for low-end hardware.
- Fix approach: Detect GPU capability (requestAnimationFrame timing, feature detection), disable/simplify shader on mobile or slow devices. Add performance monitoring.

**No Image Optimization:**
- Issue: Large images loaded without optimization, no WebP fallbacks, no lazy loading strategy
- Files: `src/pages/HomePage.tsx` (logo images with high priority), `src/pages/LocationPage.tsx`, various pages with full-resolution PNGs
- Impact: Large bundle size, slow page load on mobile/slow networks, poor Core Web Vitals scores.
- Fix approach: Use image optimization tools (Sharp already in devDependencies but not used). Serve WebP with PNG fallbacks. Use explicit `loading="lazy"` where appropriate (already done in some places, inconsistent elsewhere).

**Multiple RequestAnimationFrame Listeners:**
- Issue: Multiple scroll listeners use RAF without cleanup in some cases
- Files: `src/AppRouter.tsx` (lines 71-81 has proper cleanup, but implementation is complex)
- Impact: Potential memory leaks if listeners aren't cleaned up properly on route changes, especially with long session durations.
- Fix approach: Audit all addEventListener/removeEventListener pairs. Create a hook `useScrollListener()` to ensure consistent cleanup.

**No Lazy Loading for Off-Page Routes:**
- Issue: About and Location pages likely load all assets immediately, not code-split
- Files: `src/AppRouter.tsx` (direct imports of page components instead of lazy imports)
- Impact: Larger initial JavaScript bundle, slower first paint, poor Lighthouse scores.
- Fix approach: Use React.lazy() and Suspense for HomePage, AboutPage, LocationPage to split code by route.

**Heavy Animation Libraries:**
- Issue: Both Framer Motion and GSAP imported (check package.json)
- Files: `package.json` lists both, though GSAP doesn't appear to be actively used in src code
- Impact: Unnecessary bundle bloat (GSAP ~35KB minified if unused)
- Fix approach: Audit GSAP usage. If unused, remove from dependencies.

## Security Considerations

**Secrets Committed to Git:**
- Risk: `.env` file is tracked in git history with real Supabase credentials
- Files: `.env` (in git, should be .gitignore only)
- Current mitigation: .gitignore has `.env` rules but file was already committed
- Recommendations:
  - Immediately rotate Supabase credentials (VITE_SUPABASE_ANON_KEY, SUPABASE_PASSWORD)
  - Run `git rm --cached .env && git commit` to remove from history
  - Use `git filter-branch` or BFG repo-cleaner to remove from entire history
  - Implement pre-commit hooks to prevent .env commits

**External Links Without Validation:**
- Issue: Multiple external links to order platforms and Instagram with no URL validation or CSP headers
- Files: `src/pages/HomePage.tsx` (lines 186, 197), `src/components/layout/Navigation.tsx` (lines 49, 57, 68)
- Current mitigation: `rel="noopener noreferrer"` prevents window.opener access
- Recommendations: Add Content Security Policy headers, validate URLs before rendering, consider link proxying for analytics.

**Supabase Credentials in Browser:**
- Risk: Public anon key is necessarily exposed, but consider what data could be accessed
- Files: `src/lib/supabase.ts`
- Current mitigation: Using anon key (restricted role) is correct practice
- Recommendations: Implement Row Level Security policies on all Supabase tables, regularly audit permissions.

**No Input Validation:**
- Issue: Email click handler and external links have no validation
- Files: `src/pages/HomePage.tsx` (line 236, mailto: link construction)
- Impact: Potential for email injection if email is ever dynamic
- Fix approach: Even though currently hardcoded, add validation if email becomes dynamic in future.

## Known Issues

**Duplicate Scroll Behavior:**
- Symptoms: Scroll-to-top logic runs multiple times (useLayoutEffect + useEffect in AppRouter)
- Files: `src/AppRouter.tsx` (lines 12-37)
- Trigger: Navigation between pages
- Workaround: Use only one (useLayoutEffect is recommended for layout effects), remove redundant useEffect
- Fix: Consolidate to single useLayoutEffect with RAF backup only if needed

**Email Address Obfuscation:**
- Symptoms: Email built from split strings which provides minimal protection
- Files: `src/pages/HomePage.tsx` (lines 8-10)
- Trigger: Page load
- Workaround: None needed, but spam bots may still find address
- Fix: Consider if protection is necessary. If spam is problem, use form submission instead of mailto:.

**Archive Route Not Accessible:**
- Symptoms: MenuPage exists in archive folder but has no route
- Files: `src/pages/archive/MenuPage.tsx`, not in `src/AppRouter.tsx` routes
- Trigger: Try to navigate to /menu
- Workaround: Menu accessible via image on home page and navigation CTAs
- Fix: Either add route or delete archived component to reduce confusion

## Fragile Areas

**Scroll-Based Animations:**
- Files: `src/App.tsx` (lines 22-23, useTransform for opacity), `src/AppRouter.tsx` (lines 54-68, complex scroll math)
- Why fragile: Scroll calculations are device-specific (viewport height varies), timing-dependent animations can conflict, no debouncing on rapid scroll events
- Safe modification: Extract all scroll values to constants, add debouncing, test on multiple viewport sizes
- Test coverage: No unit tests exist for scroll calculations

**Complex WebGL Shader:**
- Files: `src/components/effects/Threads.tsx` (entire 278-line file is fragile)
- Why fragile: Complex GLSL math with hardcoded line counts (10 lines), buffer sizes, and perlin noise implementation. Small changes cause visual artifacts.
- Safe modification: Add comments explaining math, extract magic numbers, test shader changes in isolation with visual diffs
- Test coverage: No shader testing, only visual inspection

**Navigation State:**
- Files: `src/components/layout/Navigation.tsx` (mobileMenuOpen state)
- Why fragile: Mobile menu state could be inconsistent if route changes without closing menu
- Safe modification: Auto-close menu on navigation, consider extracting to app-level state
- Test coverage: No tests for mobile menu behavior

**Image Error Handling:**
- Files: `src/App.tsx` (lines 17, 25-27), fallback to text logo
- Why fragile: Only one image error handler for one image. If other images fail, no handling exists.
- Safe modification: Create reusable image error handler component
- Test coverage: Manual testing only

## Scaling Limits

**No Database Connection Strategy:**
- Current capacity: Supabase client exists but no actual queries implemented
- Limit: Cannot scale features that require data persistence
- Scaling path: Implement proper data fetching hooks, caching strategy, error handling for DB operations

**Hardcoded Business Data:**
- Current capacity: Menu, hours, location all hardcoded in JSX
- Limit: Changes require code deployment, no CMS integration
- Scaling path: Extract to Supabase or headless CMS, implement admin panel for updates

**Client-Side Only Data:**
- Current capacity: No server-side rendering or static generation
- Limit: SEO poor for dynamic content, no ability to customize metadata per page
- Scaling path: Consider Next.js migration or add appropriate meta tags dynamically

## Dependencies at Risk

**Unmaintained Dependencies:**
- Risk: `ogl` (OGL rendering library) has minimal maintenance activity
- Impact: WebGL effects may break with browser updates, security issues may not be patched
- Migration plan: Consider alternatives like Three.js or Babylon.js, or maintain fork if performance is critical

**Multiple Animation Libraries:**
- Risk: Both Framer Motion and GSAP (check if actively used)
- Impact: Bundle bloat, conflicting paradigms, maintenance burden
- Migration plan: Standardize on single library (recommend Framer Motion for React), remove GSAP if unused

## Test Coverage Gaps

**No Automated Tests:**
- What's not tested: All components, hooks, utilities, pages
- Files: Entire `src/` directory has zero test files
- Risk: Refactoring breaks features silently, regression bugs reach production
- Priority: High - recommend adding Jest + React Testing Library

**Specific Gaps:**
- Component rendering: No snapshot or visual regression tests
- Scroll behavior: No tests for useScroll, scroll listeners, scroll-to-top
- Navigation: No tests for route changes, mobile menu behavior
- Error handling: No tests for ErrorBoundary triggering, error recovery
- Performance: No Lighthouse or performance regression tests

## Missing Critical Features

**No Analytics Tracking:**
- Problem: Vercel Analytics added but no custom events tracked
- Blocks: Cannot measure feature usage, user flow analysis impossible
- Recommendation: Implement event tracking for button clicks, page views, conversions (orders)

**No Form Validation:**
- Problem: Email contact form uses mailto: instead of server validation
- Blocks: Cannot capture leads, no email validation, no GDPR compliance handling
- Recommendation: Implement proper contact form with email validation and server-side processing

## Critical Dependencies Issue

**Node Version Not Specified:**
- Issue: No .nvmrc or engines field in package.json
- Files: `package.json`, no version constraint
- Impact: Developer environment setup inconsistent, CI/CD failures due to version mismatch
- Fix: Add `.nvmrc` with Node 18+ and `"engines"` field to package.json

**Playwright Installed But Not Used:**
- Issue: Playwright in devDependencies but no e2e tests found
- Files: `package.json` line 27, no test files in codebase
- Impact: Unused dependency, misleading about test coverage
- Fix: Either implement e2e tests or remove dependency

---

*Concerns audit: 2026-03-05*
