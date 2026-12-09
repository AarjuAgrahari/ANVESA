"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck, Clock3, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SampleDataBadge } from "@/components/research/SampleDataBadge";
import { useGuestSession } from "@/lib/guest-session";
import type { SamplePaper } from "@/types/research";
import { cn } from "@/lib/utils";

interface ResearchCardProps {
  paper: SamplePaper;
}

export function ResearchCard({ paper }: ResearchCardProps) {
  const { isPaperSaved, toggleSavedPaper } = useGuestSession();
  const saved = isPaperSaved(paper.id);

  return (
    <Card interactive className="flex h-full flex-col justify-between p-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="turquoise">{paper.discipline}</Badge>
          <SampleDataBadge />
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#F3F5FA]">
            <Link
              href={`/discover?q=${encodeURIComponent(paper.title)}`}
              className="transition-colors hover:text-[#55D6BE]"
            >
              {paper.title}
            </Link>
          </h3>
          <p className="text-xs text-[#A5B1C5]">
            {paper.authors.join(", ")} · {paper.year} ·{" "}
            <span className="text-[#7B89A3]">{paper.sampleReferenceCode}</span>
          </p>
        </div>

        <p className="text-sm leading-relaxed text-[#A5B1C5] line-clamp-3">
          {paper.abstractExcerpt}
        </p>

        {paper.keyEquation ? (
          <div className="rounded-xl border border-[#28364D] bg-[#0B1020]/70 px-3 py-2 font-mono text-xs text-[#70BFFF] overflow-x-auto">
            {paper.keyEquation}
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#28364D]/80 pt-4">
        <div className="flex items-center gap-3 text-xs text-[#A5B1C5]">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5 text-[#7B89A3]" aria-hidden="true" />
            {paper.readingMinutes} min read
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSavedPaper(paper.id)}
            aria-label={saved ? `Remove ${paper.title} from library` : `Save ${paper.title} to library`}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              saved
                ? "border-[#55D6BE]/40 bg-[#55D6BE]/10 text-[#55D6BE]"
                : "border-[#28364D] bg-[#111A2E] text-[#A5B1C5] hover:border-[#384A69] hover:text-[#F3F5FA]"
            )}
          >
            {saved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Save
              </>
            )}
          </button>

          <Link
            href={`/discover?q=${encodeURIComponent(paper.title)}`}
            aria-label={`Inspect ${paper.title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#28364D] bg-[#111A2E] text-[#A5B1C5] transition-colors hover:border-[#55D6BE]/50 hover:text-[#55D6BE]"
          >
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
