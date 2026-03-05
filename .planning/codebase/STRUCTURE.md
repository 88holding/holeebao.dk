# Codebase Structure

**Analysis Date:** 2026-03-05

## Directory Layout

```
holeebao/
├── .planning/              # Documentation and planning files
├── .github/                # GitHub workflows and CI/CD configuration
├── config/                 # Build and TypeScript configuration files
├── public/                 # Static assets served directly
│   ├── images/             # Image assets (logos, menu items, photography)
│   │   ├── logos/          # Brand logo variations
│   │   ├── menu/           # Menu item photography
│   │   └── menu/optimized/ # WebP optimized versions
│   ├── fonts/              # Custom font files (Vrau Loux)
│   └── [favicon files]     # Browser tab icons
├── src/                    # Source code
│   ├── components/         # React components (organized by type)
│   │   ├── effects/        # Visual effects (WebGL, animations)
│   │   ├── layout/         # Structural components (nav, footer, error handling)
│   │   └── ui/             # Simple UI components (typewriter, shiny text)
│   ├── pages/              # Full-page components by route
│   │   └── archive/        # Archived pages no longer in use
│   ├── data/               # Data definitions and constants
│   ├── lib/                # External service clients (Supabase)
│   ├── styles/             # Global CSS styles
│   ├── App.tsx             # DEPRECATED: Old app structure (not currently used)
│   ├── AppRouter.tsx       # Main router and app wrapper
│   └── main.tsx            # React app entry point
├── index.html              # HTML entry point with SEO metadata
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.js          # Vite build configuration
├── tailwind.config.js      # Tailwind CSS theme customization
├── postcss.config.js       # PostCSS configuration
└── vercel.json             # Vercel deployment configuration
```

## Directory Purposes

**src/:**
- Purpose: All source code - React components, pages, styles, data, and utilities
- Contains: TypeScript React components, CSS modules, data definitions
- Key files: `AppRouter.tsx` (router), `main.tsx` (entry), pages and components

**src/components/:**
- Purpose: Reusable React components organized by type
- Contains: Layout components, effect components, and UI primitives
- Subdirectories:
  - `effects/`: Complex visual effects (Threads WebGL, SteamEffect SVG, FloatingBaos, TiltWrapper)
  - `layout/`: Structural page components (Navigation, Footer, ErrorBoundary, LoadingScreen)
  - `ui/`: Simple UI components (Typewriter text effect, ShinyText)

**src/pages/:**
- Purpose: Full-page components corresponding to routes
- Contains: HomePage, AboutPage, LocationPage with section content
- Special: `archive/` subdirectory for deprecated pages (MenuPage archived from old structure)

**src/data/:**
- Purpose: Centralized data definitions and constants
- Contains: `menuData.ts` with MenuItem interface, baos, drinks, hotDrinks arrays
- Key exports: Menu items organized by category, type definitions

**src/lib/:**
- Purpose: External service client initialization
- Contains: `supabase.ts` - Supabase client factory
- Initialization: Uses VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables

**src/styles/:**
- Purpose: Global CSS and Tailwind directives
- Contains: `index.css` - Global CSS imports and custom styles
- Integration: Tailwind CSS processing via PostCSS

**public/:**
- Purpose: Static assets copied directly to build output
- Contains:
  - `images/logos/` - Brand logo variations in multiple formats (YnW, YnB, BnW, etc.)
  - `images/menu/` - Menu item product photography
  - `images/menu/optimized/` - WebP versions for performance
  - `fonts/` - Custom Vrau Loux display font
  - Favicon files for various platforms (favicon.ico, 16x16, 32x32, apple-touch-icon, android-chrome)

**config/:**
- Purpose: Build and configuration files (can be at root or in config/)
- Files duplicated from root:
  - `tsconfig.json` - TypeScript compiler options
  - `tsconfig.node.json` - Node.js config for build tools
  - `vite.config.js` - Vite bundler configuration
  - `tailwind.config.js` - Tailwind CSS theme
  - `postcss.config.js` - CSS processor config
  - `vercel.json` - Vercel deployment config

## Key File Locations

**Entry Points:**
- `index.html`: HTML document, loads global meta tags, SEO, OG tags, structured data (JSON-LD for restaurant schema)
- `src/main.tsx`: React app initialization, mounts ErrorBoundary and AppRouter, initializes Vercel Analytics
- `src/AppRouter.tsx`: Route definitions, loading state, navigation wrapper, background effects control

**Configuration:**
- `tsconfig.json`: TypeScript strict mode, path aliases (@/* → src/*)
- `vite.config.js`: Security headers, asset optimization, chunk splitting strategy
- `tailwind.config.js`: Custom colors (bao-* palette), custom fonts (Vrau Loux), animations
- `package.json`: Dependencies (React 18, Router 7, Framer Motion, OGL, Supabase)

**Core Logic:**
- `src/AppRouter.tsx`: Router logic, scroll behavior, effects orchestration
- `src/components/layout/Navigation.tsx`: Navigation state and routing
- `src/components/effects/Threads.tsx`: WebGL background shader and rendering (most complex file)
- `src/data/menuData.ts`: Menu item definitions with TypeScript interfaces

**Testing:**
- Test results directory: `test-results/` - Contains Playwright test output (present in git status)
- No dedicated test files in src/ - Playwright tests likely in separate directory

## Naming Conventions

**Files:**
- Components: PascalCase (e.g., `HomePage.tsx`, `Navigation.tsx`)
- Utilities/Data: camelCase or lowercase (e.g., `menuData.ts`, `supabase.ts`)
- Styles: `.css` with corresponding component imports
- Pages: PascalCase with "Page" suffix (e.g., `HomePage.tsx`)

**Directories:**
- kebab-case for multi-word directories: `components/`, `public/images/`, `effects/`
- Lowercase single words: `lib/`, `data/`, `src/`, `pages/`
- Special: `archive/` for deprecated code

**Components (React):**
- Props interfaces: `{ComponentName}Props` pattern visible in some files
- Named exports for page components, some components may be default exports
- Motion components prefixed with `motion.` from Framer Motion

**Data & Variables:**
- Constants in UPPER_SNAKE_CASE: `MenuItem` type exports, `baos` array, `hotDrinks` array
- CSS classes: Tailwind utility-first (e.g., `text-white font-display font-bold text-5xl`)
- Color tokens: `bao-golden`, `bao-golden-dark`, `bao-gray-dark` (Tailwind extended colors)

## Where to Add New Code

**New Feature:**
- Primary code: `src/pages/[FeatureName]Page.tsx` (if full page) or `src/components/[Feature]/`
- Tests: `test-results/` or separate test directory
- Data: If needed, add to `src/data/` with TypeScript interface

**New Component/Module:**
- Reusable layout components: `src/components/layout/[ComponentName].tsx`
- Visual effects: `src/components/effects/[EffectName].tsx`
- Simple UI elements: `src/components/ui/[ComponentName].tsx`
- Page-specific logic: `src/components/[PageName]/[ComponentName].tsx` (not currently used, but recommended pattern)

**Utilities:**
- Shared helpers: `src/lib/[utility].ts` (for external services like Supabase already here)
- Helper functions: Could go in `src/utils/` (new directory, not currently present)
- Constants: `src/data/` for content, or top of relevant file for code constants

**Styles:**
- Global CSS: `src/styles/index.css`
- Component-scoped: Import Tailwind classes directly in component JSX (current pattern)
- Custom animations: Define in `tailwind.config.js` under `keyframes` and `animation`

## Special Directories

**src/pages/archive/:**
- Purpose: Deprecated page components no longer in active routes
- Generated: No, manually created during refactoring
- Committed: Yes, preserved in git history
- Contents: `MenuPage.tsx` (old menu route, now integrated into HomePage)
- Notes: Kept for reference, not imported into AppRouter

**public/images/menu/optimized/:**
- Purpose: WebP-compressed versions of menu photography for performance
- Generated: Likely from Sharp package during build or manual optimization
- Committed: Yes, included in git
- Format: WebP with size variants (480px, 1024px width)

**.planning/:**
- Purpose: Documentation and planning artifacts
- Generated: Yes, created by GSD mapping process
- Committed: Yes, tracked in git
- Contents: ARCHITECTURE.md, STRUCTURE.md, CONVENTIONS.md, TESTING.md, CONCERNS.md, INTEGRATIONS.md, STACK.md

