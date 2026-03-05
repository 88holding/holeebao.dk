# Architecture

**Analysis Date:** 2026-03-05

## Pattern Overview

**Overall:** Single Page Application (SPA) with client-side routing and progressive enhancement via heavy animation and visual effects

**Key Characteristics:**
- React 18 with TypeScript for type safety
- React Router v7 for client-side navigation
- Framer Motion for scroll-triggered and interactive animations
- WebGL rendering (via OGL) for complex background effects
- Vite for fast development and optimized production builds
- Static content site with performance-optimized animations and interactions

## Layers

**Presentation Layer:**
- Purpose: Render UI components and handle visual interactions
- Location: `src/components/`, `src/pages/`
- Contains: React components (layout, effects, UI), pages, and animated elements
- Depends on: Framer Motion, React Router, utility components
- Used by: AppRouter, main application entry point

**Routing Layer:**
- Purpose: Manage client-side navigation and page state transitions
- Location: `src/AppRouter.tsx`
- Contains: BrowserRouter configuration, route definitions, ScrollToTop behavior, background effect state
- Depends on: React Router, page components, Navigation component
- Used by: Main entry point after initial load

**Data Layer:**
- Purpose: Centralized data definitions and external service initialization
- Location: `src/data/`, `src/lib/`
- Contains: Menu data definitions, Supabase client initialization
- Depends on: Supabase SDK for client connectivity
- Used by: Page components that need menu/data context

**Effects Layer:**
- Purpose: Visual effects and animations
- Location: `src/components/effects/`
- Contains: Threads (WebGL background), SteamEffect (animated SVG), FloatingBaos, TiltWrapper (3D tilt interaction)
- Depends on: Framer Motion, OGL library, React hooks
- Used by: Multiple pages for atmospheric visual effects

**Layout Layer:**
- Purpose: Shared structural components across pages
- Location: `src/components/layout/`
- Contains: Navigation (header with routing), Footer, ErrorBoundary (error handling), LoadingScreen
- Depends on: React Router, Framer Motion
- Used by: AppRouter, individual pages

## Data Flow

**Navigation Flow:**

1. User clicks navigation link or accesses URL
2. React Router matches route in `src/AppRouter.tsx`
3. `ScrollToTop` utility scrolls page to top
4. Target page component mounts (HomePage, AboutPage, LocationPage)
5. Page renders with Framer Motion animations
6. Background effects (Threads) fade based on scroll position

**Loading Sequence:**

1. `index.html` loads, runs initial script to set scroll restoration to 'manual'
2. `src/main.tsx` mounts React app with ErrorBoundary wrapper
3. `AppRouter` checks loading state (1200ms initial loading screen)
4. After loading, BrowserRouter wraps content with Navigation
5. Background effects enabled after 1200ms or on first scroll
6. Pages animate in with motion.div transitions

**State Management:**

- **Route State:** Handled by React Router (URL, pathname, navigation type)
- **Local Component State:** useState for individual component concerns (loading, menu toggle, image errors)
- **Scroll State:** Framer Motion's `useScroll()` provides scroll position and velocity
- **Animation State:** Framer Motion manages animation state internally
- **Effect Control:** Components use useEffect to manage animation lifecycle and event listeners

**Supabase Integration:**

- Connection initialized in `src/lib/supabase.ts` with environment variables
- Currently set up but not actively used in components (prepared for future features)
- Credentials loaded from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

## Key Abstractions

**Motion Wrapper Components:**
- Purpose: Encapsulate animation logic for reuse
- Examples: `src/components/effects/TiltWrapper.tsx` (3D tilt on image), `src/components/ui/Typewriter.tsx` (sequential text reveal)
- Pattern: Wrapper components accept children and apply motion behavior

**Effect Components:**
- Purpose: Isolated visual effects that can be composed
- Examples: `src/components/effects/Threads.tsx` (WebGL shader background), `src/components/effects/SteamEffect.tsx` (animated SVG)
- Pattern: Self-contained with internal state, configure via props

**Page Components:**
- Purpose: Full-page sections with distinct content and layout
- Examples: `src/pages/HomePage.tsx`, `src/pages/AboutPage.tsx`
- Pattern: Each page is a self-contained motion.section with animations triggered by scroll position

**Layout Components:**
- Purpose: Persistent UI elements across routes
- Examples: `src/components/layout/Navigation.tsx` (fixed header), `src/components/layout/Footer.tsx` (page footer)
- Pattern: Render consistently regardless of route, manage local state for interactive features (mobile menu)

## Entry Points

**index.html:**
- Location: `/Users/vincent/holeebao/index.html`
- Triggers: Browser page load
- Responsibilities:
  - Sets scroll restoration to 'manual' via inline script
  - Defines SEO meta tags and Open Graph tags
  - Includes JSON-LD structured data for restaurant schema
  - Mounts React app into `<div id="root">`

**src/main.tsx:**
- Location: `src/main.tsx`
- Triggers: React initialization after HTML DOM loads
- Responsibilities:
  - Creates React root and mounts App wrapped in StrictMode
  - Wraps app in ErrorBoundary for error handling
  - Initializes Vercel Analytics for tracking
  - Loads global CSS styles

**src/AppRouter.tsx:**
- Location: `src/AppRouter.tsx`
- Triggers: After initial loading screen (1200ms)
- Responsibilities:
  - Creates BrowserRouter for client-side routing
  - Manages loading screen display
  - Controls BackgroundEffects visibility and opacity
  - Renders Navigation and Routes
  - Handles scroll-to-top on route changes

## Error Handling

**Strategy:** Error Boundary pattern with graceful fallback UI

**Patterns:**

- **React Error Boundary:** `src/components/layout/ErrorBoundary.tsx` catches component render errors and displays fallback UI
- **Error Logging:** Errors logged to console in development (if needed, Sentry integration mentioned in TODO)
- **Graceful Degradation:** Image errors handled with fallback text (e.g., in HomePage and App components)
- **Network Errors:** External links open with target="_blank" and rel="noopener noreferrer" for safety

## Cross-Cutting Concerns

**Logging:**
- Console logging used during development
- Production builds strip console.log via Terser configuration
- No centralized logging service currently implemented

**Validation:**
- TypeScript strict mode for type checking
- Environment variable validation for Supabase credentials
- No runtime validation library (zod/yup) in use

**Authentication:**
- No user authentication currently implemented
- Supabase client initialized but not used for auth
- Future feature prepared via Supabase integration

**Performance Optimization:**
- Chunk splitting: react-vendor and framer-motion split into separate bundles
- Source maps disabled in production
- Console logs dropped in production builds
- Lazy loading for images (loading="lazy" attribute)
- Scroll event listeners use passive flag for better scroll performance
- RequestAnimationFrame for scroll-based calculations to avoid jank
- WebGL shader (Threads) pauses when scrolled past hero section to save GPU

**Responsive Design:**
- Tailwind CSS for responsive utilities
- Mobile-first approach with breakpoints (sm, md, lg)
- Mobile navigation menu with hamburger toggle
- Responsive image sizing and text scaling
