"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  FileText,
  Trash2,
  Upload,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResearchCard } from "@/components/research/ResearchCard";
import { PublicationCard } from "@/components/research/PublicationCard";
import { PaperUploadModal } from "@/components/research/PaperUploadModal";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button, buttonStyle } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SAMPLE_TRENDING_PAPERS } from "@/data/sampleResearch";
import { useGuestSession } from "@/lib/guest-session";
import {
  deleteProcessedPaper,
  listSavedPapers,
} from "@/lib/papers/storage";
import type { ProcessedPaper } from "@/types/paper";
import { formatBytes } from "@/lib/utils";

export default function LibraryPage() {
  const {
    savedPaperIds,
    savedPublications,
    recentQueries,
    clearGuestHistory,
  } = useGuestSession();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadedPapers, setUploadedPapers] = useState<ProcessedPaper[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listSavedPapers()
      .then((papers) => {
        if (!cancelled) setUploadedPapers(papers);
      })
      .catch(() => {
        if (!cancelled) {
          setStorageError(
            "IndexedDB storage is unavailable in this browser context."
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const savedSamplePapers = SAMPLE_TRENDING_PAPERS.filter((paper) =>
    savedPaperIds.includes(paper.id)
  );
  const totalSaved =
    uploadedPapers.length + savedPublications.length + savedSamplePapers.length;

  async function handleRemoveUploaded(id: string) {
    try {
      await deleteProcessedPaper(id);
      setUploadedPapers((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setStorageError("Unable to remove paper from browser IndexedDB.");
    }
  }

  return (
    <div>
      <PageHeader
        badge="Guest Workspace · Local Browser Storage"
        badgeTone="turquoise"
        title="Research Library"
        description="Your uploaded PDFs (IndexedDB), saved academic publications, and recent searches persist locally in this browser—no account required."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload PDF
            </Button>
            {savedPublications.length > 0 ||
            savedPaperIds.length > 0 ||
            recentQueries.length > 0 ? (
              <Button variant="subtle" size="md" onClick={clearGuestHistory}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear Search &amp; Bookmarks
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {storageError ? (
          <p className="rounded-xl border border-[#E8C98A]/40 bg-[#E8C98A]/10 px-4 py-3 text-xs text-[#E8C98A]">
            {storageError}
          </p>
        ) : null}

        {recentQueries.length > 0 ? (
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#A5B1C5]">
              Recent Guest Searches
            </h2>
            <div className="flex flex-wrap gap-2">
              {recentQueries.map((q) => (
                <Link key={q} href={`/discover?q=${encodeURIComponent(q)}`}>
                  <Badge
                    tone="neutral"
                    className="px-3 py-1 hover:border-[#55D6BE]/50 hover:text-[#F3F5FA]"
                  >
                    {q}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {totalSaved === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-5 w-5" aria-hidden="true" />}
            title="Your guest library is empty"
            description="Upload a research PDF for browser-side Paper Intelligence, or save publications from Discover."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setUploadOpen(true)}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload PDF
                </Button>
                <Link
                  href="/discover"
                  className={buttonStyle({ variant: "secondary", size: "md" })}
                >
                  Discover Research
                </Link>
              </div>
            }
          />
        ) : (
          <div className="space-y-10">
            {uploadedPapers.length > 0 ? (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
                    Uploaded PDFs ({uploadedPapers.length})
                  </h2>
                  <Badge tone="turquoise">IndexedDB Local</Badge>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {uploadedPapers.map((doc) => (
                    <Card
                      key={doc.id}
                      interactive
                      className="flex flex-col justify-between p-6 space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="turquoise">PDF Manuscript</Badge>
                          <span className="font-mono text-xs text-[#7B89A3]">
                            {formatBytes(doc.metadata.fileSize)}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold leading-snug text-[#F3F5FA]">
                          <Link
                            href={`/paper?id=${encodeURIComponent(doc.id)}`}
                            className="hover:text-[#55D6BE]"
                          >
                            {doc.metadata.title}
                          </Link>
                        </h3>
                        <p className="text-xs text-[#A5B1C5]">
                          {doc.metadata.pageCount}{" "}
                          {doc.metadata.pageCount === 1 ? "page" : "pages"} ·{" "}
                          {doc.metadata.totalWords.toLocaleString()} words ·{" "}
                          {doc.sections.length} sections
                        </p>
                        {doc.overview.abstract ? (
                          <p className="line-clamp-3 text-xs leading-relaxed text-[#A5B1C5]">
                            {doc.overview.abstract}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center justify-between border-t border-[#28364D] pt-4">
                        <Link
                          href={`/paper?id=${encodeURIComponent(doc.id)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55D6BE] hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          Open in Reader
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleRemoveUploaded(doc.id)}
                          aria-label={`Remove ${doc.metadata.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#28364D] px-2.5 py-1 text-xs text-[#A5B1C5] hover:border-[#E8C98A]/50 hover:text-[#E8C98A] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            ) : null}

            {savedPublications.length > 0 ? (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
                    Saved Publications ({savedPublications.length})
                  </h2>
                  <Badge tone="turquoise">Live Literature</Badge>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {savedPublications.map((pub) => (
                    <PublicationCard key={pub.id} publication={pub} />
                  ))}
                </div>
              </section>
            ) : null}

            {savedSamplePapers.length > 0 ? (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
                    Saved Sample Records ({savedSamplePapers.length})
                  </h2>
                  <Badge tone="lavender">Sample Corpus</Badge>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {savedSamplePapers.map((paper) => (
                    <ResearchCard key={paper.id} paper={paper} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </div>

      <PaperUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onPaperSaved={(paper) => {
          setUploadedPapers((prev) => [
            paper,
            ...prev.filter((p) => p.id !== paper.id),
          ]);
        }}
      />
    </div>
  );
}
