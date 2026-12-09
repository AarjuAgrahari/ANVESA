# ANVESA

**Explore Beyond What You Know.**

ANVESA is an interactive scientific research and learning platform designed for students, researchers, and curious learners to discover academic literature, study complex scientific concepts, explore interactive models, and organize personal research in a calm, guest-first workspace.

## Stack

- **Framework:** Next.js (App Router + Route Handlers) + React + TypeScript
- **Styling:** Tailwind CSS v4 (Midnight Cosmos + Aurora theme)
- **Typography:** Space Grotesk (headings) & Inter (body) via `next/font/google`
- **Motion & Icons:** Framer Motion & Lucide React
- **Academic Literature Sources:** OpenAlex API, arXiv API, and Crossref API (server-side via `/api/research/search`, no paid API keys required)

## Routes

- `/` — Home (hero, universal search redirecting to live `/discover`, PDF upload selector, sample trending research, continue exploring, featured discovery)
- `/discover` — Live academic research discovery engine querying OpenAlex, arXiv, and Crossref with DOI/arXiv/title deduplication, preprint distinction, filters (source, publication year, sort/relevance, peer-reviewed vs. preprint), and pagination
- `/explore` — Interactive research feed & conceptual learning threads
- `/library` — Guest-first personal library persisting saved live publications, sample papers, and recent searches in browser `localStorage`
- `/lab` — Scientific laboratory with real-time SVG wave superposition sandbox
- `/projects` — Research projects workspace preview
- `/about` — Platform vision, design principles, and open architecture
- `/api/research/search` — Server-side Route Handler aggregating, normalizing, deduplicating, and caching results from OpenAlex, arXiv, and Crossref

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Folder structure, design tokens, and guest-first architecture
- [FEATURES.md](./FEATURES.md) — Transparent status across Implemented, Partially Implemented, and Planned features
- [DEVELOPMENT.md](./DEVELOPMENT.md) — Local setup, verification commands, and conventions
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel deployment guide and environment configuration
