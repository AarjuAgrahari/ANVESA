"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Info,
  ListTree,
  Search,
  Sigma,
  Table2,
  Trash2,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyle } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { PaperUploadModal } from "@/components/research/PaperUploadModal";
import {
  deleteProcessedPaper,
  getProcessedPaperById,
  saveProcessedPaper,
} from "@/lib/papers/storage";
import type { ProcessedPaper } from "@/types/paper";
import { cn, formatBytes } from "@/lib/utils";

type MobilePanel = "reader" | "toc" | "overview";
type CenterTab = "text" | "structures";

interface LoadedPaperState {
  id: string;
  paper: ProcessedPaper | null;
  error: string | null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedLine(line: string, query: string): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return line;

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
  const parts = line.split(regex);
  if (parts.length === 1) return line;

  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={idx}
        className="rounded bg-[#55D6BE]/25 px-0.5 text-[#F3F5FA]"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function PaperWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paperId = (searchParams.get("id") ?? "").trim();

  const [loadedState, setLoadedState] = useState<LoadedPaperState | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("reader");
  const [centerTab, setCenterTab] = useState<CenterTab>("text");
  const [uploadOpen, setUploadOpen] = useState(false);

  // Reset page & search when switching documents without effect cascades
  const [syncedId, setSyncedId] = useState(paperId);
  if (paperId !== syncedId) {
    setSyncedId(paperId);
    setCurrentPage(1);
    setSearchQuery("");
    setCenterTab("text");
  }

  useEffect(() => {
    if (!paperId) return;
    let cancelled = false;

    getProcessedPaperById(paperId)
      .then((doc) => {
        if (cancelled) return;
        setLoadedState({ id: paperId, paper: doc, error: null });
      })
      .catch(() => {
        if (cancelled) return;
        setLoadedState({
          id: paperId,
          paper: null,
          error: "Unable to read document from browser IndexedDB storage.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [paperId]);

  const loading = Boolean(paperId) && loadedState?.id !== paperId;
  const paper =
    paperId && loadedState?.id === paperId ? loadedState.paper : null;
  const loadError =
    paperId && loadedState?.id === paperId ? loadedState.error : null;

  // Keyboard Left/Right page navigation when focus is not inside an input
  useEffect(() => {
    if (!paper) return;
    const totalPages = paper.metadata.pageCount;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        setCurrentPage((p) => Math.max(1, p - 1));
      } else if (event.key === "ArrowRight") {
        setCurrentPage((p) => Math.min(totalPages, p + 1));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [paper]);

  // Document-wide search matches per page
  const searchSummary = useMemo(() => {
    const q = searchQuery.trim();
    if (!paper || !q) {
      return { totalMatches: 0, pageMatches: [] as Array<{ pageNumber: number; count: number }> };
    }
    const regex = new RegExp(escapeRegExp(q), "gi");
    const pageMatches: Array<{ pageNumber: number; count: number }> = [];
    let totalMatches = 0;

    for (const page of paper.pages) {
      const matches = page.text.match(regex);
      const count = matches ? matches.length : 0;
      if (count > 0) {
        totalMatches += count;
        pageMatches.push({ pageNumber: page.pageNumber, count });
      }
    }

    return { totalMatches, pageMatches };
  }, [paper, searchQuery]);

  async function handleToggleSave() {
    if (!paper) return;
    const updated: ProcessedPaper = {
      ...paper,
      savedToLibrary: !paper.savedToLibrary,
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveProcessedPaper(updated);
      setLoadedState({ id: paper.id, paper: updated, error: null });
    } catch {
      // Ignore storage error gracefully
    }
  }

  async function handleRemovePaper() {
    if (!paper) return;
    try {
      await deleteProcessedPaper(paper.id);
    } finally {
      router.push("/library");
    }
  }

  function jumpToPage(pageNum: number) {
    if (!paper) return;
    const clamped = Math.max(1, Math.min(paper.metadata.pageCount, pageNum));
    setCurrentPage(clamped);
    setCenterTab("text");
    setMobilePanel("reader");
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-3" />
          <Skeleton className="h-96 lg:col-span-6" />
          <Skeleton className="h-96 lg:col-span-3" />
        </div>
      </div>
    );
  }

  if (!paperId || loadError || !paper) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title={
            loadError
              ? "Unable to open paper"
              : paperId
                ? "Paper not found in browser storage"
                : "ANVESA Paper Intelligence"
          }
          description={
            loadError ??
            (paperId
              ? "This document may have been removed or cleared from your browser's IndexedDB storage."
              : "Upload a research PDF to extract text, navigate detected sections, search inside pages, and inspect heuristic insights privately in your browser.")
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => setUploadOpen(true)}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload PDF Paper
              </Button>
              <Link
                href="/library"
                className={buttonStyle({ variant: "secondary", size: "md" })}
              >
                Open Guest Library
              </Link>
            </div>
          }
        />

        <PaperUploadModal
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
        />
      </div>
    );
  }

  const activePageData =
    paper.pages.find((p) => p.pageNumber === currentPage) ?? paper.pages[0];
  const progressPct = Math.round(
    (currentPage / Math.max(1, paper.metadata.pageCount)) * 100
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Workspace Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#28364D] bg-[#111A2E]/90 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/library"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A5B1C5] hover:text-[#55D6BE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Library
            </Link>
            <span className="text-xs text-[#28364D]">/</span>
            <Badge tone="turquoise">Paper Intelligence</Badge>
            <span className="text-xs text-[#7B89A3]">
              {paper.metadata.pageCount} pages ·{" "}
              {paper.metadata.totalWords.toLocaleString()} words ·{" "}
              {formatBytes(paper.metadata.fileSize)}
            </span>
          </div>
          <h1 className="truncate font-display text-xl font-bold text-[#F3F5FA] sm:text-2xl">
            {paper.metadata.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant={paper.savedToLibrary ? "secondary" : "primary"}
            size="sm"
            onClick={() => void handleToggleSave()}
          >
            {paper.savedToLibrary ? (
              <>
                <BookmarkCheck
                  className="h-3.5 w-3.5 text-[#55D6BE]"
                  aria-hidden="true"
                />
                Saved in Library
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Save to Library
              </>
            )}
          </Button>

          <Button
            variant="subtle"
            size="sm"
            onClick={() => setUploadOpen(true)}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            New PDF
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleRemovePaper()}
            aria-label="Remove paper from browser storage"
          >
            <Trash2 className="h-3.5 w-3.5 text-[#E8C98A]" aria-hidden="true" />
            Remove
          </Button>
        </div>
      </div>

      {/* Mobile / Tablet Panel Switcher */}
      <div className="flex items-center gap-2 lg:hidden">
        {(
          [
            { id: "toc", label: "Sections & Pages" },
            { id: "reader", label: "Reader" },
            { id: "overview", label: "Overview" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobilePanel(tab.id)}
            className={cn(
              "flex-1 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
              mobilePanel === tab.id
                ? "border-[#55D6BE]/50 bg-[#17243A] text-[#55D6BE]"
                : "border-[#28364D] bg-[#111A2E] text-[#A5B1C5]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Three-Panel Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT PANEL: TOC, Sections, Page Navigation, Document Info */}
        <aside
          aria-label="Document navigation and structure"
          className={cn(
            "space-y-5 lg:col-span-3",
            mobilePanel !== "toc" && "hidden lg:block"
          )}
        >
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5FA]">
                <ListTree
                  className="h-4 w-4 text-[#55D6BE]"
                  aria-hidden="true"
                />
                Extracted Sections
              </h2>
              <span className="text-xs text-[#7B89A3]">
                {paper.sections.length}
              </span>
            </div>

            {paper.sections.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#7B89A3]">
                No standard numbered or academic section headings were detected
                in this document. Use page navigation below.
              </p>
            ) : (
              <nav
                aria-label="Table of contents"
                className="max-h-72 space-y-1 overflow-y-auto pr-1"
              >
                {paper.sections.map((sec) => {
                  const isActive = sec.pageNumber === currentPage;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => jumpToPage(sec.pageNumber)}
                      className={cn(
                        "flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                        isActive
                          ? "bg-[#55D6BE]/10 text-[#55D6BE]"
                          : "text-[#A5B1C5] hover:bg-[#111A2E] hover:text-[#F3F5FA]"
                      )}
                    >
                      <span className="line-clamp-2 font-medium">
                        {sec.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-[#7B89A3]">
                        p.{sec.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#F3F5FA]">
                Pages
              </h2>
              <span className="font-mono text-xs text-[#70BFFF]">
                {currentPage} / {paper.metadata.pageCount}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 max-h-44 overflow-y-auto pr-1">
              {paper.pages.map((p) => (
                <button
                  key={p.pageNumber}
                  type="button"
                  onClick={() => jumpToPage(p.pageNumber)}
                  className={cn(
                    "rounded-lg border py-1.5 font-mono text-xs transition-colors cursor-pointer",
                    p.pageNumber === currentPage
                      ? "border-[#55D6BE] bg-[#55D6BE]/15 font-semibold text-[#55D6BE]"
                      : "border-[#28364D] bg-[#0B1020]/60 text-[#A5B1C5] hover:border-[#384A69] hover:text-[#F3F5FA]"
                  )}
                >
                  {p.pageNumber}
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-3 text-xs">
            <h2 className="font-display text-sm font-semibold text-[#F3F5FA]">
              Document Info
            </h2>
            <dl className="space-y-2 text-[#A5B1C5]">
              <div>
                <dt className="text-[#7B89A3]">File</dt>
                <dd className="truncate font-mono text-[#F3F5FA]">
                  {paper.metadata.fileName}
                </dd>
              </div>
              {paper.metadata.authors.length > 0 ? (
                <div>
                  <dt className="text-[#7B89A3]">Authors (PDF Metadata)</dt>
                  <dd className="text-[#F3F5FA]">
                    {paper.metadata.authors.join(", ")}
                  </dd>
                </div>
              ) : null}
              {paper.metadata.creationDate ? (
                <div>
                  <dt className="text-[#7B89A3]">Created</dt>
                  <dd className="text-[#F3F5FA]">
                    {paper.metadata.creationDate}
                  </dd>
                </div>
              ) : null}
              {paper.metadata.creator ? (
                <div>
                  <dt className="text-[#7B89A3]">Creator</dt>
                  <dd className="truncate text-[#A5B1C5]">
                    {paper.metadata.creator}
                  </dd>
                </div>
              ) : null}
            </dl>
          </Card>
        </aside>

        {/* CENTRAL PANEL: Search Within Document, Reader, Structures */}
        <section
          aria-label="Paper content and search"
          className={cn(
            "space-y-5 lg:col-span-6",
            mobilePanel !== "reader" && "hidden lg:block"
          )}
        >
          {/* Search Within Document */}
          <Card className="p-4 space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-[#28364D] bg-[#0B1020]/80 px-3 py-2 focus-within:border-[#55D6BE]/70">
              <Search
                className="h-4 w-4 shrink-0 text-[#55D6BE]"
                aria-hidden="true"
              />
              <label htmlFor="paper-in-doc-search" className="sr-only">
                Search within extracted paper text
              </label>
              <input
                id="paper-in-doc-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search terms, equations, or keywords within this paper..."
                className="w-full bg-transparent text-sm text-[#F3F5FA] placeholder:text-[#7B89A3] focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-[#A5B1C5] hover:text-[#F3F5FA] cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
            </div>

            {searchQuery.trim() ? (
              searchSummary.totalMatches === 0 ? (
                <p className="text-xs text-[#E8C98A]">
                  No matches found for “{searchQuery.trim()}” in this document.
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[#A5B1C5]">
                    {searchSummary.totalMatches}{" "}
                    {searchSummary.totalMatches === 1 ? "match" : "matches"} on
                    pages:
                  </span>
                  {searchSummary.pageMatches.map((pm) => (
                    <button
                      key={pm.pageNumber}
                      type="button"
                      onClick={() => jumpToPage(pm.pageNumber)}
                      className={cn(
                        "rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors cursor-pointer",
                        pm.pageNumber === currentPage
                          ? "border-[#55D6BE] bg-[#55D6BE]/15 text-[#55D6BE]"
                          : "border-[#28364D] bg-[#111A2E] text-[#70BFFF] hover:border-[#70BFFF]/60"
                      )}
                    >
                      p.{pm.pageNumber} ({pm.count})
                    </button>
                  ))}
                </div>
              )
            ) : null}
          </Card>

          {/* Reader Progress & Tab Switcher */}
          <Card className="overflow-hidden">
            <div className="border-b border-[#28364D] bg-[#111A2E]/80 px-5 py-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCenterTab("text")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      centerTab === "text"
                        ? "bg-[#17243A] text-[#55D6BE]"
                        : "text-[#A5B1C5] hover:text-[#F3F5FA]"
                    )}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Page Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setCenterTab("structures")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      centerTab === "structures"
                        ? "bg-[#17243A] text-[#55D6BE]"
                        : "text-[#A5B1C5] hover:text-[#F3F5FA]"
                    )}
                  >
                    <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
                    Equations, Figures &amp; Tables (
                    {paper.equations.length +
                      paper.figures.length +
                      paper.tables.length}
                    )
                  </button>
                </div>

                <span className="font-mono text-xs text-[#A5B1C5]">
                  Progress: {progressPct}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B1020]">
                <div
                  className="h-full rounded-full bg-[#55D6BE] transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {centerTab === "text" ? (
              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between border-b border-[#28364D]/70 pb-3 text-xs text-[#A5B1C5]">
                  <span className="font-medium text-[#F3F5FA]">
                    Page {activePageData?.pageNumber ?? currentPage} of{" "}
                    {paper.metadata.pageCount}
                  </span>
                  <span>
                    {activePageData?.wordCount.toLocaleString() ?? 0} words on
                    page
                  </span>
                </div>

                {!paper.metadata.hasExtractableText ? (
                  <div className="flex items-start gap-3 rounded-xl border border-[#E8C98A]/40 bg-[#E8C98A]/10 p-4 text-xs leading-relaxed text-[#E8C98A]">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      No extractable text layer was detected in this PDF. It
                      appears to be a scanned image document; OCR is not
                      included in this browser-only release.
                    </span>
                  </div>
                ) : activePageData && activePageData.lines.length > 0 ? (
                  <div className="space-y-2.5 text-sm leading-relaxed text-[#E4E9F4]">
                    {activePageData.lines.map((line, idx) => (
                      <p key={idx} className="break-words">
                        {renderHighlightedLine(line, searchQuery)}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm italic text-[#7B89A3]">
                    No extractable text on this page.
                  </p>
                )}

                {/* Page Prev / Next Controls */}
                <div className="flex items-center justify-between border-t border-[#28364D] pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>
                  <span className="font-mono text-xs text-[#A5B1C5]">
                    Page {currentPage} / {paper.metadata.pageCount}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage >= paper.metadata.pageCount}
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(paper.metadata.pageCount, p + 1)
                      )
                    }
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div className="flex items-start gap-2.5 rounded-xl border border-[#28364D] bg-[#0B1020]/70 p-3.5 text-xs text-[#A5B1C5]">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#70BFFF]"
                    aria-hidden="true"
                  />
                  <span>
                    Candidate equations, figure references, and table references
                    are detected from extracted PDF text. Visual diagrams and
                    raster plots are not interpreted.
                  </span>
                </div>

                {/* Equations */}
                <div className="space-y-2.5">
                  <h3 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5FA]">
                    <Sigma
                      className="h-4 w-4 text-[#70BFFF]"
                      aria-hidden="true"
                    />
                    Equation Candidates ({paper.equations.length})
                  </h3>
                  {paper.equations.length === 0 ? (
                    <p className="text-xs text-[#7B89A3]">
                      No equation-like text lines were detected.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {paper.equations.map((eq) => (
                        <div
                          key={eq.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-[#28364D] bg-[#0B1020]/80 px-3.5 py-2.5"
                        >
                          <code className="break-all font-mono text-xs text-[#70BFFF]">
                            {eq.text}
                          </code>
                          <button
                            type="button"
                            onClick={() => jumpToPage(eq.pageNumber)}
                            className="shrink-0 font-mono text-[11px] text-[#55D6BE] hover:underline cursor-pointer"
                          >
                            p.{eq.pageNumber}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Figures */}
                <div className="space-y-2.5">
                  <h3 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5FA]">
                    <ImageIcon
                      className="h-4 w-4 text-[#A78BFA]"
                      aria-hidden="true"
                    />
                    Figure References ({paper.figures.length})
                  </h3>
                  {paper.figures.length === 0 ? (
                    <p className="text-xs text-[#7B89A3]">
                      No figure references were detected in extracted text.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {paper.figures.map((fig) => (
                        <div
                          key={fig.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-[#28364D] bg-[#111A2E]/70 px-3.5 py-2.5 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-semibold text-[#C4B5FD]">
                              {fig.label}
                            </span>
                            <p className="text-[#A5B1C5]">{fig.context}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => jumpToPage(fig.pageNumber)}
                            className="shrink-0 font-mono text-[11px] text-[#55D6BE] hover:underline cursor-pointer"
                          >
                            p.{fig.pageNumber}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tables */}
                <div className="space-y-2.5">
                  <h3 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5FA]">
                    <Table2
                      className="h-4 w-4 text-[#55D6BE]"
                      aria-hidden="true"
                    />
                    Table References ({paper.tables.length})
                  </h3>
                  {paper.tables.length === 0 ? (
                    <p className="text-xs text-[#7B89A3]">
                      No table references were detected in extracted text.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {paper.tables.map((tbl) => (
                        <div
                          key={tbl.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-[#28364D] bg-[#111A2E]/70 px-3.5 py-2.5 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-semibold text-[#55D6BE]">
                              {tbl.label}
                            </span>
                            <p className="text-[#A5B1C5]">{tbl.preview}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => jumpToPage(tbl.pageNumber)}
                            className="shrink-0 font-mono text-[11px] text-[#55D6BE] hover:underline cursor-pointer"
                          >
                            p.{tbl.pageNumber}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </Card>
        </section>

        {/* RIGHT PANEL: Paper Overview & Heuristic Insights */}
        <aside
          aria-label="Paper overview and extracted metadata"
          className={cn(
            "space-y-5 lg:col-span-3",
            mobilePanel !== "overview" && "hidden lg:block"
          )}
        >
          <Card className="p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-[#F3F5FA]">
              Paper Overview
            </h2>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A5B1C5]">
                Extracted Abstract
              </h3>
              {paper.overview.abstract ? (
                <p className="text-xs leading-relaxed text-[#A5B1C5]">
                  {paper.overview.abstract}
                </p>
              ) : (
                <p className="text-xs italic text-[#7B89A3]">
                  No explicit abstract section detected.
                </p>
              )}
            </div>

            {paper.overview.keywords.length > 0 ? (
              <div className="space-y-2 border-t border-[#28364D] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A5B1C5]">
                  Keywords
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {paper.overview.keywords.map((kw) => (
                    <Badge key={kw} tone="neutral">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </Card>

          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[#F3F5FA]">
                <FlaskConical
                  className="h-4 w-4 text-[#A78BFA]"
                  aria-hidden="true"
                />
                Heuristic Highlights
              </h2>
              <Badge tone="lavender">Inferred</Badge>
            </div>

            <p className="text-[11px] leading-relaxed text-[#7B89A3]">
              Matched heuristically from extracted section text—no generative AI
              was used.
            </p>

            {(
              [
                {
                  label: "Research Objective",
                  value: paper.overview.objective,
                },
                {
                  label: "Methodology",
                  value: paper.overview.methodology,
                },
                {
                  label: "Main Findings",
                  value: paper.overview.findings,
                },
                {
                  label: "Limitations",
                  value: paper.overview.limitations,
                },
              ] as const
            ).map((item) => (
              <div
                key={item.label}
                className="space-y-1 border-t border-[#28364D]/80 pt-3"
              >
                <h3 className="text-xs font-medium text-[#F3F5FA]">
                  {item.label}
                </h3>
                {item.value ? (
                  <p className="text-xs leading-relaxed text-[#A5B1C5]">
                    {item.value}
                  </p>
                ) : (
                  <p className="text-xs italic text-[#7B89A3]">
                    Not explicitly detected in extracted sections.
                  </p>
                )}
              </div>
            ))}
          </Card>
        </aside>
      </div>

      <PaperUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
      />
    </div>
  );
}
