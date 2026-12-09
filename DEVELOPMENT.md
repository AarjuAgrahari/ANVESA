# Development Guide

## Prerequisites

- Node.js 20+ (verified on Node.js `v24.14.1`)
- npm 10+

## Local Setup

```bash
npm install
npm run dev
```

The development server runs at [http://localhost:3000](http://localhost:3000).

## Quality & Verification Commands

- **Type-check & production build:**
  ```bash
  npm run build
  ```
- **Lint:**
  ```bash
  npm run lint
  ```
- **Start production server (after build):**
  ```bash
  npm run start
  ```

## Coding Conventions

1. **No fake AI or live-data illusions:** Never present sample datasets or planned features as live API output. Tag sample items with `isSampleData: true` and render a `SampleDataBadge`.
2. **Guest-first access:** Never gate browsing, search filtering, or lab simulations behind mandatory authentication.
3. **Zero paid dependencies / API keys:** Keep core frontend workflows working out-of-the-box using open-source packages (`next`, `react`, `tailwindcss`, `framer-motion`, `lucide-react`).
4. **Suspense for URL search params:** Any Client Component calling `useSearchParams()` must be wrapped in a `<Suspense>` boundary for Next.js production builds.
5. **Accessibility:** Maintain keyboard focus visibility (`:focus-visible`), semantic landmarks, descriptive `aria-label` attributes on icon controls, and `MotionConfig reducedMotion="user"`.
