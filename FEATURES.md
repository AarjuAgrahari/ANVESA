# ANVESA Feature Status

This document maintains an honest inventory of what works today versus what is partially built or planned for future phases.

## Implemented

- **ANVESA Paper Intelligence (`/paper`, `PaperUploadModal`, `src/lib/papers/`):**
  - Drag-and-drop and file-browser PDF upload with 20 MB size limit, `%PDF-` magic signature validation, and graceful handling of invalid, empty, corrupted, encrypted, and scanned (no-text-layer) PDFs.
  - 100% browser-side page-by-page text and metadata extraction via `pdfjs-dist` (`public/pdf.worker.min.mjs`) with live progress reporting.
  - Heuristic academic section detection (Abstract, Introduction, Related Work, System Model, Methodology, Experimental Setup, Results, Discussion, Limitations, Conclusion, Future Work, References, Appendix, plus numbered variations).
  - Conservative extraction of equation-like text blocks, figure references, and table references with preserved page numbers.
  - 3-panel responsive Paper Intelligence Workspace: Left Panel (title, TOC/sections, page grid, document metadata), Central Panel (page-by-page reader, reading progress, in-document search with highlighted matches and page-jump pills, Equations/Figures/Tables tab, keyboard Left/Right navigation), Right Panel (extracted abstract, keywords, and clearly labeled heuristic insights).
  - Local `IndexedDB` persistence (`anvesa_paper_intelligence_db`) allowing guests to save, reopen, inspect, and remove uploaded PDFs in `/library` and `/paper`.
- **Live Multi-Source Academic Discovery (`/discover` & `/api/research/search`):**
  - Server-side Next.js Route Handler querying **OpenAlex**, **arXiv**, and **Crossref** public APIs in parallel with timeouts (`8.5s`), polite `User-Agent` headers, and bounded 5-minute in-memory TTL caching.
  - Cross-source deduplication (DOI, arXiv ID, normalized title + year), `Peer-Reviewed` vs. `Preprint` classification, source/year/sort/type filters, and pagination.
- **Guest-First Library (`/library`):** Manages uploaded PDFs (`IndexedDB`), saved live publications, saved sample papers, and recent search queries (`localStorage`).
- **App Router Foundation, Midnight Cosmos + Aurora UI & Lab (`/`, `/explore`, `/lab`, `/projects`, `/about`):** Responsive navigation, accessible modals, loading skeletons, empty states, and client-side SVG Wave Superposition Explorer.

## Partially Implemented

- **Optional Sign In:** Minimal navbar button opens a modal explaining Guest Mode and planned optional account sync; authentication backend is not wired yet.
- **Homepage Trending, Explore Feed & Projects (`/`, `/explore`, `/projects`):** Display clearly labeled sample datasets (`isSampleData: true`) while live discovery powers `/discover` and local PDFs power `/paper`.

## Planned

- **OCR for Scanned PDFs:** Client or optional worker OCR for image-only PDFs lacking an embedded text layer.
- **Mathematical Equation Rendering:** KaTeX / MathJax typesetting for extracted equations and `/lab` notebooks.
- **Additional Research Lab Modules:** Symbolic derivation canvas and molecular/atmospheric spectrum inspector.
- **Optional User Authentication & Cloud Sync:** Optional open-source auth (e.g., Auth.js / ORCID) for syncing saved publications and projects across devices.
- **Custom Research Projects:** Creating, annotating, and exporting BibTeX/RIS collections in `/projects`.
