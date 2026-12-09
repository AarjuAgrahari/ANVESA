"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { Bookmark, Trash2, Upload } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResearchCard } from "@/components/research/ResearchCard";
import { PublicationCard } from "@/components/research/PublicationCard";
import { PaperUploadModal } from "@/components/research/PaperUploadModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button, buttonStyle } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SAMPLE_TRENDING_PAPERS } from "@/data/sampleResearch";
import { useGuestSession } from "@/lib/guest-session";

interface SelectedPdfInfo {
  name: string;
  size: number;
  lastModified: number;
}

export default function LibraryPage() {
  const {
    savedPaperIds,
    savedPublications,
    recentQueries,
    clearGuestHistory,
  } = useGuestSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState<SelectedPdfInfo | null>(null);

  const savedSamplePapers = SAMPLE_TRENDING_PAPERS.filter((paper) =>
    savedPaperIds.includes(paper.id)
  );
  const totalSaved = savedPublications.length + savedSamplePapers.length;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedPdf({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    });
    setUploadOpen(true);
    event.target.value = "";
  }

  return (
    <div>
      <PageHeader
        badge="Guest Workspace · Local Browser Storage"
        badgeTone="turquoise"
        title="Research Library"
        description="Your saved academic publications, sample papers, and recent searches persist locally in this browser—no account required."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload PDF
            </Button>
            {totalSaved > 0 || recentQueries.length > 0 ? (
              <Button variant="subtle" size="md" onClick={clearGuestHistory}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear Local Data
              </Button>
            ) : null}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Select PDF paper to upload"
            />
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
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
            description="Search for real papers in Discover or bookmark sample papers from Home to build your reading list locally."
            action={
              <Link
                href="/discover"
                className={buttonStyle({ variant: "primary", size: "md" })}
              >
                Discover Research
              </Link>
            }
          />
        ) : (
          <div className="space-y-10">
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
        onClose={() => {
          setUploadOpen(false);
          setSelectedPdf(null);
        }}
        initialFile={selectedPdf}
      />
    </div>
  );
}
