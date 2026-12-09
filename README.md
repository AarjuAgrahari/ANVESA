# ANVESA

**Explore Beyond What You Know.**

ANVESA is an interactive scientific research and learning platform designed for students, researchers, and curious learners to discover academic literature, study complex scientific concepts, explore interactive models, and organize personal research in a calm, guest-first workspace.

## Stack

- **Framework:** Next.js (App Router + Route Handlers) + React + TypeScript
- **Styling:** Tailwind CSS v4 (Midnight Cosmos + Aurora theme)
- **Typography:** Space Grotesk (headings) & Inter (body) via `next/font/google`
- **Motion & Icons:** Framer Motion & Lucide React
- **Academic Literature Sources:** OpenAlex API, arXiv API, and Crossref API (server-side via `/api/research/search`, no paid API keys required)
- **Paper Intelligence (Browser-Side):** `pdfjs-dist` (`public/pdf.worker.min.mjs`) + browser `IndexedDB` persistence (`anvesa_paper_intelligence_db`)

## Routes

- `/` — Home (hero, universal search redirecting to live `/discover`, drag-and-drop PDF upload modal, sample trending research, continue exploring, featured discovery)
- `/discover` — Live academic research discovery engine querying OpenAlex, arXiv, and Crossref with DOI/arXiv/title deduplication, preprint distinction, filters, and pagination
- `/paper` — **Paper Intelligence Workspace** (3-panel reader for uploaded PDFs: TOC & extracted sections, page-by-page text, in-document search & match highlighting, equations/figures/tables inspector, and heuristic overview)
- `/explore` — Interactive research feed & conceptual learning threads
- `/library` — Guest-first personal library managing uploaded PDFs (`IndexedDB`), saved live publications, sample papers, and recent searches (`localStorage`)
- `/lab` — Scientific laboratory with real-time SVG wave superposition sandbox
- `/projects` — Research projects workspace preview
- `/about` — Platform vision, design principles, and open architecture
- `/api/research/search` — Server-side Route Handler aggregating, normalizing, deduplicating, and caching results from OpenAlex, arXiv, and Crossref

## Paper Intelligence Architecture & Limitations

- **100% Browser-Side Processing:** PDFs (up to `20 MB`) are validated (`%PDF-` signature + size/type) and parsed locally in the browser using `pdfjs-dist`; private manuscripts are never uploaded to external servers.
- **Storage:** Extracted documents are persisted locally in `IndexedDB` (`anvesa_paper_intelligence_db`). If `IndexedDB` is blocked or full, ANVESA surfaces a warning and falls back gracefully.
- **Honest Extraction Scope:**
  - Heuristic section detection, equation candidate extraction, figure/table text references, and overview highlights (`Objective`, `Methodology`, `Findings`, `Limitations`) are rule-based over extracted text—no generative AI is used.
  - Scanned image-only PDFs without an embedded text layer are detected and clearly reported (OCR is not included in this browser release).
  - Visual diagrams and raster figures are referenced by text mentions only and are not visually interpreted.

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
