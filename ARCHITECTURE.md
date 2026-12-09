# ANVESA Architecture

## Directory Structure

```text
src/
├── app/                      # Next.js App Router routes & global styles
│   ├── about/page.tsx
│   ├── discover/page.tsx
│   ├── explore/page.tsx
│   ├── lab/page.tsx
│   ├── library/page.tsx
│   ├── projects/page.tsx
│   ├── globals.css           # Midnight Cosmos + Aurora CSS variables & theme tokens
│   ├── layout.tsx            # Root layout, Google fonts, GuestSessionProvider, Navbar/Footer
│   ├── not-found.tsx
│   └── page.tsx              # Initial Homepage
├── components/
│   ├── discover/             # /discover client filtering workspace
│   ├── home/                 # Homepage sections (Hero, Trending, Continue Exploring, Featured)
│   ├── lab/                  # Interactive scientific simulation components
│   ├── layout/               # Navbar, Footer, CosmicBackdrop, PageHeader
│   ├── research/             # ResearchCard, PaperUploadModal, SampleDataBadge
│   └── ui/                   # Reusable primitives (Button, Badge, Card, Modal, Skeleton, EmptyState)
├── data/
│   └── sampleResearch.ts     # Labeled sample corpus, sample threads, and lab directory
├── lib/
│   ├── guest-session.tsx     # Guest-first state provider (localStorage + optional auth hook point)
│   └── utils.ts              # Class combiner & file-size formatter
├── styles/
│   └── tokens.ts             # Centralized color, typography, and motion tokens
└── types/
    └── research.ts           # TypeScript domain models & auth capability interface
```

## Design System: Midnight Cosmos + Aurora

Defined in `src/styles/tokens.ts` and `src/app/globals.css`:

- **Main background:** `#0B1020`
- **Secondary background:** `#111A2E`
- **Card surface:** `#17243A`
- **Primary accent (Turquoise):** `#55D6BE`
- **Secondary accent (Lavender):** `#A78BFA`
- **Highlight:** `#70BFFF`
- **Premium accent (Gold, used sparingly):** `#E8C98A`
- **Primary / Secondary text:** `#F3F5FA` / `#A5B1C5`
- **Subtle border:** `#28364D`

## Guest-First & Optional Auth Architecture

`GuestSessionProvider` (`src/lib/guest-session.tsx`) wraps the application so visitors immediately have:
- Local bookmarking (`savedPaperIds`) and recent search history (`recentQueries`) persisted in `localStorage`.
- An `AuthCapabilities` contract (`mode: "guest"`, `isAuthenticated: false`, `optionalSignInReady: true`) that allows a future phase to attach optional OAuth/ORCID authentication without blocking guest access.

## Data Integrity

All initial paper cards, continuation threads, featured highlights, and project templates carry `isSampleData: true` and display an explicit badge (`Sample Corpus`, `Sample Dataset`, `Sample Paths`, or `Sample Note`) so sample records are never confused with live academic APIs.
