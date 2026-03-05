# Testing Patterns

**Analysis Date:** 2026-03-05

## Test Framework

**Status:** Not configured

- No test runner installed (Jest, Vitest, etc. not in dependencies)
- No test files present in codebase
- `playwright` listed in devDependencies (^1.57.0) but not for unit testing
- Playwright intended for E2E testing if configured

**Package Manager:**
- npm (lockfile: package-lock.json)

## Running Tests

Currently no test infrastructure in place. To add tests, would need:

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

## Test File Organization

**Current State:** No test files exist

**If implementing:**
- Recommended pattern: Co-locate test files with components
- Naming: `ComponentName.test.tsx` or `ComponentName.spec.tsx` next to `ComponentName.tsx`
- Example structure:
  ```
  src/
  ├── components/
  │   ├── ui/
  │   │   ├── ShinyText.tsx
  │   │   └── ShinyText.test.tsx
  │   ├── layout/
  │   │   ├── Navigation.tsx
  │   │   └── Navigation.test.tsx
  ```

## Test Structure

**No tests currently implemented.** Recommended structure when adding:

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComponentName from './ComponentName';

describe('ComponentName', () => {
  beforeEach(() => {
    // Setup for each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  it('should render correctly', () => {
    render(<ComponentName prop="value" />);
    expect(screen.getByText('expected text')).toBeInTheDocument();
  });

  it('should handle user interaction', async () => {
    const user = userEvent.setup();
    render(<ComponentName />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByText('result')).toBeInTheDocument();
  });
});
```

## Mocking

**Framework:** Not configured (would use Vitest's vi for mocking)

**If implementing, patterns would include:**

### Mock modules:
```typescript
import { vi } from 'vitest';

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  }
}));
```

### Mock functions:
```typescript
const mockCallback = vi.fn();
render(<Component onEvent={mockCallback} />);
expect(mockCallback).toHaveBeenCalled();
```

### Mock API responses:
```typescript
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  }
}));
```

## What to Test

**High priority (if implementing tests):**

- **Error Boundary** (`src/components/layout/ErrorBoundary.tsx`)
  - Should render error UI when error caught
  - Should log errors in dev mode
  - Should display fallback UI with refresh button

- **Navigation** (`src/components/layout/Navigation.tsx`)
  - Should render all navigation links
  - Should highlight active route
  - Should toggle mobile menu on button click
  - Should close menu when link clicked

- **Data utilities** (`src/data/menuData.ts`)
  - Menu data exports should match MenuItem interface
  - Category grouping should be correct
  - Price/availability fields should be properly typed

- **Routing** (`src/AppRouter.tsx`)
  - ScrollToTop should trigger on navigation
  - Loading screen should display for correct duration
  - Background effects should only show on home page

## What NOT to Test

**Low priority (skip in unit tests):**

- Third-party animation libraries (framer-motion, gsap, ogl)
- Third-party UI behavior (Framer Motion animations, transitions)
- External API calls (Supabase) - use mocks instead
- Browser APIs in isolation (useScroll, useTransform) - test through component behavior
- Stylesheet application (Tailwind classes)

## Test Types

**No formal test suite currently implemented**

**Recommended approach when implementing:**

### Unit Tests:
- Test individual functions and components in isolation
- Mock external dependencies
- Scope: Button clicks, form submissions, conditional rendering
- Tools: Vitest, React Testing Library

### Integration Tests:
- Test multiple components working together
- Test routing and navigation
- Test data flow between components
- Tools: Vitest + React Testing Library

### E2E Tests:
- Playwright already in devDependencies
- Could test user workflows end-to-end
- Scope: Complete user journeys (navigation, menu browsing, etc.)
- Tools: Playwright

## Test Patterns for Common Scenarios

**Async Testing (when implemented):**
```typescript
it('should load data', async () => {
  render(<ComponentWithData />);
  const element = await screen.findByText('loaded');
  expect(element).toBeInTheDocument();
});
```

**Error Testing (when implemented):**
```typescript
it('should display error state', () => {
  render(<Component error={new Error('Test error')} />);
  expect(screen.getByText(/error/i)).toBeInTheDocument();
});
```

**Animation Testing (when implemented):**
```typescript
it('should animate element', () => {
  vi.mock('framer-motion');
  const { motion } = require('framer-motion');
  render(<AnimatedComponent />);
  expect(motion.div).toHaveBeenCalled();
});
```

## Coverage

**Current:** No coverage tracking

**Recommendation:** Add coverage reporting once test suite exists

```bash
vitest --coverage
```

**Target coverage goals (suggested):**
- Statements: >60% for utility functions, >40% for UI components
- Branches: >50% for conditional logic
- Functions: >60% for utilities, >30% for components
- Lines: Match statements coverage

## Manual Testing Notes

**Currently used for QA:**
- Browser testing during development (`npm run dev`)
- Playwright installed but not configured for automated E2E tests
- Visual regression testing done manually

**Key areas for manual testing:**
- Navigation and routing (works on both desktop and mobile)
- Animation performance (GPU usage, FPS)
- Image loading and error states
- Mobile responsiveness (viewport sizes)
- Cross-browser compatibility (Chrome, Safari, Firefox)

---

*Testing analysis: 2026-03-05*
