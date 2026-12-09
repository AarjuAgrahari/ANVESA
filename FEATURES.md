# ANVESA Feature Status

This document maintains an honest inventory of what works today versus what is partially built or planned for future phases.

## Implemented

- **Live Multi-Source Academic Discovery (`/discover` & `/api/research/search`):**
  - Server-side Next.js Route Handler querying **OpenAlex**, **arXiv**, and **Crossref** public APIs in parallel with timeouts (`8.5s`), polite `User-Agent` identification, and bounded in-memory TTL caching (5 minutes).
  - Supports keyword, topic, paper title, and natural-language research question queries (including stop-word-aware arXiv query normalization).
  - Reconstructs genuine OpenAlex abstracts from `abstract_inverted_index`, strips JATS XML/HTML markup from Crossref abstracts, and decodes Atom XML metadata from arXiv without fabricating missing fields.
  - **Deduplication:** Merges duplicate records across sources by normalized DOI, canonical arXiv ID, and normalized title + publication year proximity, preserving multi-source provenance badges and preferring richer peer-reviewed classification while keeping open-access PDF links.
  - **Preprint vs. Peer-Reviewed Distinction:** Distinguishes `Peer-Reviewed`, `Preprint` (arXiv, Crossref `posted-content`, OpenAlex repositories), `Proceedings`, and `Book / Chapter` labels based on upstream metadata.
  - **Filters & Pagination:** Filter by source (`All Sources`, `OpenAlex`, `arXiv`, `Crossref`), publication year (`Any`, `Last 2y`, `Last 5y`, `2020+`, or custom `From`–`To` range), sort order (`Relevance`, `Newest First`, `Most Cited`), and publication type (`All`, `Peer-Reviewed`, `Preprints`), plus `Load More Publications` pagination with cross-page deduplication.
  - **Resilience & UX States:** Loading skeletons, helpful empty states, and per-source status badges surfacing partial failures or HTTP `429`/`503` rate limits gracefully.
- **Guest-First Library Persistence (`/library`):** Bookmark live academic publications as well as sample papers and view recent search queries in browser `localStorage` without signing in.
- **App Router Foundation & Navigation:** Responsive top navigation bar (`Discover`, `Explore`, `Research Lab`, `Library`), mobile drawer, and footer links (`Projects`, `About`) across all 7 routes plus `404` handling.
- **Midnight Cosmos + Aurora Design System & UI Primitives:** Centralized color/typography tokens, `Space Grotesk` + `Inter`, cosmic backdrop, `Button`, `Badge`, `Card`, `Modal`, `Skeleton`, and `EmptyState`.
- **Homepage (`/`):** Hero with universal search routing into live `/discover`, native `.pdf` upload file selector with honest Coming Soon state, labeled sample trending cards, guest continuity banner, and featured scientific discovery card.
- **Interactive Lab Module (`/lab`):** Client-side real-time SVG Wave Superposition & Beat Envelope Explorer.

## Partially Implemented

- **PDF Paper Upload:** Opens a native `.pdf` file selector, validates `.pdf` metadata locally, and presents a transparent **Coming Soon** state; full PDF parsing is not implemented yet.
- **Optional Sign In:** Minimal navbar button opens a modal explaining Guest Mode and planned optional account sync; authentication backend is not wired yet.
- **Homepage Trending & Explore Feed (`/`, `/explore`, `/projects`):** Continue to display clearly labeled sample datasets (`isSampleData: true`) while live discovery powers `/discover`.

## Planned

- **Open-Source PDF Ingestion Pipeline:** Client/server extraction of sections, figures, equations, and references from uploaded PDFs.
- **Mathematical Equation Rendering:** KaTeX / MathJax integration for typeset equations in abstracts, `/explore`, and `/lab`.
- **Additional Research Lab Modules:** Symbolic derivation canvas and molecular/atmospheric spectrum inspector.
- **Optional User Authentication & Cloud Sync:** Optional open-source auth (e.g., Auth.js / ORCID) for syncing saved publications and projects across devices.
- **Custom Research Projects:** Creating, annotating, and exporting BibTeX/RIS collections in `/projects`.
