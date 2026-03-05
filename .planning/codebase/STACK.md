# Technology Stack

**Analysis Date:** 2026-03-05

## Languages

**Primary:**
- TypeScript 5.9.3 - Type-safe React components and configuration

**Secondary:**
- JavaScript - Build configuration files (vite.config.js, tailwind.config.js, postcss.config.js)

## Runtime

**Environment:**
- Node.js (version not specified, lockfile v3 indicates npm 9.x or 10.x)

**Package Manager:**
- npm 9.x+ (lockfileVersion 3)
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- React 18.3.1 - UI library for component-based development
- react-dom 18.3.1 - React DOM rendering

**Routing:**
- react-router-dom 7.10.1 - Client-side routing and navigation

**Animation & Effects:**
- framer-motion 12.23.24 - Declarative animations and transitions
- gsap 3.13.0 - GSAP animation library for complex effects
- ogl 1.0.11 - WebGL graphics library for visual effects
- canvas-confetti 1.9.4 - Confetti animation effects

**Styling:**
- Tailwind CSS 3.4.18 - Utility-first CSS framework
- PostCSS 8.5.6 - CSS transformation tooling
- Autoprefixer 10.4.21 - Automatic vendor prefix support

**Build/Dev:**
- Vite 5.4.0 - Lightning-fast build tool and dev server
- @vitejs/plugin-react 4.3.2 - Vite plugin for React Fast Refresh
- TypeScript 5.9.3 - Static type checking

**Build Optimization:**
- Terser 5.44.1 - JavaScript minification and compression
- Sharp 0.34.5 - Image processing and optimization

**UI Components:**
- shadcn 3.5.0 - Component CLI for managing UI component library

**Testing:**
- playwright 1.57.0 - End-to-end testing framework

## Key Dependencies

**Critical:**
- framer-motion 12.23.24 - Core animation library for scroll-based and interactive effects
- Tailwind CSS 3.4.18 - Complete styling system with custom theme extensions
- react-router-dom 7.10.1 - Essential for multi-page routing (HomePage, LocationPage, MenuPage)

**Infrastructure:**
- @supabase/supabase-js 2.98.0 - Backend as a service client for data/auth integration
- @vercel/analytics 1.6.1 - Analytics tracking for monitoring user engagement

## Configuration

**Environment:**
- Environment variables via `.env` file (present)
- Vite-specific env variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Path alias defined: `@` → `./src` in `tsconfig.json`

**Build:**
- `vite.config.js` - Primary build configuration with:
  - React Fast Refresh plugin
  - Security headers middleware for dev server
  - Terser minification with console dropping in production
  - Chunk splitting strategy (react-vendor, framer-motion)
  - Source maps disabled in production
- `tsconfig.json` - TypeScript configuration with:
  - ES2020 target
  - Strict mode enabled
  - No unused locals/parameters
  - JSX automatic transformation
- `tailwind.config.js` - Tailwind customization with:
  - Custom color scheme (bao-white, bao-cream, bao-gray, bao-golden variants)
  - Custom font families (Vrau Loux display/sans)
  - Custom animations (float, steam, fadeIn, slideUp, shine)

**CSS Processing:**
- `postcss.config.js` - PostCSS plugins (tailwindcss, autoprefixer)

## Platform Requirements

**Development:**
- Node.js (npm 9.x+)
- Modern browser with WebGL support (for OGL effects)
- TypeScript 5.9.3

**Production:**
- Deployment target: Vercel (primary) with Netlify fallback
- `vercel.json` - Vercel configuration with SPA rewrite rules
- `netlify.toml` - Netlify configuration with:
  - Build command: `npm run build`
  - Publish directory: `dist`
  - Security headers configured
  - Cache-Control headers for immutable assets

---

*Stack analysis: 2026-03-05*
