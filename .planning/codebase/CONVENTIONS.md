# Coding Conventions

**Analysis Date:** 2026-03-05

## Naming Patterns

**Files:**
- React components: PascalCase (e.g., `Navigation.tsx`, `LoadingScreen.tsx`, `FloatingBaos.tsx`)
- Data/utility files: camelCase (e.g., `menuData.ts`, `supabase.ts`)
- Directory names: camelCase (e.g., `components`, `effects`, `layout`, `pages`)

**Functions:**
- Component functions: PascalCase (arrow function or named export), e.g., `export default function HomePage() {}`
- Helper/utility functions: camelCase, e.g., `handleImageError`, `applyScroll`, `applySize`
- Event handlers: camelCase with "handle" prefix, e.g., `handleMouseMove`, `handleScroll`, `handleImageError`
- React hooks with side effects: camelCase, e.g., `useScroll`, `useTransform`, `useLocation`, `useNavigationType`

**Variables:**
- State variables: camelCase, e.g., `imageError`, `isLoading`, `steamEnabled`, `mobileMenuOpen`
- Constants (data): camelCase or UPPER_SNAKE_CASE when truly constant, e.g., `baos`, `drinks`, `links`, `colorMap`
- Loop/temp variables: Single letters acceptable (i, x, y), e.g., `for (int i = 0; i < u_line_count; i++)`
- Object keys: camelCase, e.g., `{ id: string; name: string; description?: string; }`

**Types/Interfaces:**
- Interface names: PascalCase, e.g., `MenuItem`, `ThreadsProps`, `TypewriterProps`, `Props`, `State`
- Generic type parameters: Single capital letters (T, K, V) or descriptive PascalCase

## Code Style

**Formatting:**
- No explicit linter config found (no .eslintrc or .prettierrc)
- TypeScript strict mode enabled: `"strict": true` in tsconfig.json
- Unused locals enforcement: `"noUnusedLocals": true` enabled
- Unused parameters enforcement: `"noUnusedParameters": true` enabled

**Indentation & Spacing:**
- 2-space indentation standard (observed in all source files)
- Space before opening brace in functions and blocks
- Consistent spacing around operators and in JSX attributes

**Linting:**
- Strict TypeScript compilation with no unused variables/parameters
- No fallthrough cases in switch statements: `"noFallthroughCasesInSwitch": true`
- Type inference widely used with explicit type annotations where beneficial

## Import Organization

**Order:**
1. React and React hooks (e.g., `import { useState, useEffect }`)
2. Third-party packages (e.g., `import { motion }`, `import { Link }`)
3. Local/relative imports (e.g., `import Navigation from './components/layout/Navigation'`)
4. Styles (e.g., `import './styles/index.css'`)

**Path Aliases:**
- `@/*` maps to `./src/*` (configured in tsconfig.json)
- Examples: `@/components/ShinyText`, `@/lib/supabase`
- Mostly not used in current codebase; relative imports preferred

**Example Import Pattern:**
```typescript
import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import SteamEffect from './components/SteamEffect';
import './styles/index.css';
```

## Error Handling

**Patterns:**
- Error boundaries: `ErrorBoundary.tsx` component wraps application with `componentDidCatch` and `getDerivedStateFromError`
- Development logging: `console.error()` for errors in dev mode only (`if (import.meta.env.DEV)`)
- TODO comments for unimplemented error handling: "TODO: Log to error reporting service in production (e.g., Sentry)"
- Conditional rendering for error states: Check state flags and render fallback UI
- Image error handling: `onError` callbacks (e.g., `onError={handleImageError}`)

## Logging

**Framework:** `console` (browser standard)

**Patterns:**
- Development-only logging: Wrapped in `if (import.meta.env.DEV)` checks
- Error logging: `console.error('Error caught by boundary:', error, errorInfo)`
- No production logging configured (marked as TODO for error tracking service)
- Analytics: Vercel Analytics imported in `main.tsx` for performance tracking

## Comments

**When to Comment:**
- Algorithm explanation (e.g., Perlin noise implementation in Threads.tsx)
- Non-obvious logic (e.g., GPU optimization comments: "// Cap DPR at 1 to save GPU")
- Section markers for large components (e.g., `{/* ============ HERO SECTION ============ */}`)
- TODO/FIXME items for future work (e.g., "TODO: Log to error reporting service")

**JSDoc/TSDoc:**
- Minimal JSDoc usage observed
- Interface properties documented implicitly through TypeScript types
- Function parameters typed with interfaces instead of JSDoc

## Function Design

**Size:** Functions generally kept focused; largest source files are pages (250-327 lines) but contain multiple sections/components within one file

**Parameters:**
- Object destructuring for component props (e.g., `{ text, disabled = false, speed = 5, className = '', color = 'white' }`)
- Default parameters for optional props (e.g., `delay = 0`, `speed = 50`)
- Type annotations with interfaces for React component props

**Return Values:**
- Components return JSX
- Hooks return cleanup functions (e.g., `useEffect(() => { ... return () => clearTimeout(timer); }, [])`)
- Event handlers return void or handle side effects
- Custom hooks return values or state setters

## Module Design

**Exports:**
- Default export pattern preferred for React components: `export default function HomePage() {}`
- Named exports for data and types: `export interface MenuItem {}`, `export const baos: MenuItem[] = []`
- Mixed exports in data files: both named exports and default for combined exports

**Barrel Files:**
- Not used in current structure
- Direct imports preferred (e.g., `import Navigation from './components/layout/Navigation'` not from barrel)

## Component Structure

**Pattern:** Functional components with React hooks

**Typical structure:**
```typescript
// Imports at top
import { hooks, libraries } from 'react';
import ThirdParty from 'external-library';
import LocalComponent from './local-component';

// Type/Interface definitions
interface ComponentProps {
  prop1: string;
  prop2?: number;
}

// Main component function
export default function ComponentName({ prop1, prop2 = 0 }: ComponentProps) {
  // State declarations
  const [state, setState] = useState(initialValue);

  // Derived state/computations
  const computedValue = useMemo(() => ..., [deps]);

  // Event handlers
  const handleEvent = useCallback(() => { ... }, [deps]);

  // Effects
  useEffect(() => {
    // setup
    return () => {
      // cleanup
    };
  }, [deps]);

  // Render
  return (
    <div>
      {/* JSX content */}
    </div>
  );
}
```

## State Management

- React useState for local component state
- No global state manager (Redux, Zustand, etc.)
- Props drilling for parent-to-child communication
- URL state via react-router-dom (useLocation, useNavigationType)

## Environment Variables

**Access pattern:** `import.meta.env.VITE_*` for Vite environment variables

**Examples:**
- `import.meta.env.VITE_SUPABASE_URL`
- `import.meta.env.VITE_SUPABASE_ANON_KEY`
- `import.meta.env.DEV` for development check

---

*Convention analysis: 2026-03-05*
