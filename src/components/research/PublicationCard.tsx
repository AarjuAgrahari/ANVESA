"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  FileText,
  LockOpen,
  Quote,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { useGuestSession } from "@/lib/guest-session";
import type {
  AcademicPublication,
  AcademicSource,
  PublicationKind,
} from "@/types/research";
import { cn, sanitizeHttpUrl } from "@/lib/utils";

interface PublicationCardProps {
  publication: AcademicPublication;
}

const SOURCE_LABELS: Record<AcademicSource, string> = {
  openalex: "OpenAlex",
  arxiv: "arXiv",
  crossref: "Crossref",
};

const KIND_TONES: Record<PublicationKind, BadgeTone> = {
  "peer-reviewed": "turquoise",
  preprint: "lavender",
  proceedings: "highlight",
  book: "neutral",
  unknown: "neutral",
};

function formatAuthors(authors: string[]): string {
  if (authors.length === 0) return "Authors not listed in source metadata";
  if (authors.length <= 4) return authors.join(", ");
  return `${authors.slice(0, 4).join(", ")} +${authors.length - 4} more`;
}

export function PublicationCard({ publication }: PublicationCardProps) {
  const { isPublicationSaved, toggleSavedPublication } = useGuestSession();
  const saved = isPublicationSaved(publication.id);
  const [expanded, setExpanded] = useState(false);

  const primaryHref = sanitizeHttpUrl(
    publication.url ??
      (publication.doi ? `https://doi.org/${publication.doi}` : null) ??
      (publication.arxivId ? `https://arxiv.org/abs/${publication.arxivId}` : null)
  );
  const safePdfUrl = sanitizeHttpUrl(publication.openAccess.pdfUrl);
  const safeDoiHref = publication.doi
    ? sanitizeHttpUrl(`https://doi.org/${publication.doi}`)
    : null;

  const abstractText = publication.abstract;
  const hasLongAbstract = Boolean(abstractText && abstractText.length > 260);

  return (
    <Card interactive className="flex h-full flex-col justify-between p-6">
      <div className="space-y-3.5">
        {/* Top Metadata Badges: Publication Kind, Open Access, Sources */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={KIND_TONES[publication.publicationKind]}>
              {publication.publicationKindLabel}
            </Badge>

            {publication.openAccess.isOpenAccess === true ? (
              <Badge tone="turquoise" className="bg-[#55D6BE]/5">
                <LockOpen className="h-3 w-3" aria-hidden="true" />
                Open Access
              </Badge>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {publication.sources.map((src) => (
              <span
                key={src}
                className="rounded-md border border-[#28364D] bg-[#0B1020]/70 px-2 py-0.5 text-[11px] font-medium text-[#A5B1C5]"
              >
                {SOURCE_LABELS[src]}
              </span>
            ))}
          </div>
        </div>

        {/* Title & Authors */}
        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#F3F5FA]">
            {primaryHref ? (
              <a
                href={primaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#55D6BE]"
              >
                {publication.title}
              </a>
            ) : (
              publication.title
            )}
          </h3>
          <p className="text-xs leading-relaxed text-[#A5B1C5]">
            {formatAuthors(publication.authors)}
          </p>
        </div>

        {/* Publication Date & Venue */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A5B1C5]">
          {publication.publicationDate ? (
            <span className="inline-flex items-center gap-1 text-[#70BFFF]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {publication.publicationDate}
            </span>
          ) : null}

          {publication.venue ? (
            <span className="text-[#A5B1C5]">
              {publication.venue}
            </span>
          ) : null}

          {publication.citedByCount !== null ? (
            <span className="inline-flex items-center gap-1 text-[#7B89A3]">
              <Quote className="h-3 w-3" aria-hidden="true" />
              {publication.citedByCount.toLocaleString()} citations
            </span>
          ) : null}
        </div>

        {/* Abstract */}
        {abstractText ? (
          <div className="space-y-1">
            <p
              className={cn(
                "text-sm leading-relaxed text-[#A5B1C5]",
                !expanded && "line-clamp-3"
              )}
            >
              {abstractText}
            </p>
            {hasLongAbstract ? (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="text-xs font-medium text-[#55D6BE] hover:underline cursor-pointer"
              >
                {expanded ? "Show less" : "Read full abstract"}
              </button>
            ) : null}
          </div>
        ) : (
          <p className="text-xs italic text-[#7B89A3]">
            Abstract not provided by upstream metadata source.
          </p>
        )}
      </div>

      {/* Footer: DOI, PDF / Landing Links, Save */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#28364D]/80 pt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {publication.doi && safeDoiHref ? (
            <a
              href={safeDoiHref}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-[210px] truncate rounded-md border border-[#28364D] bg-[#0B1020]/70 px-2 py-1 font-mono text-[11px] text-[#70BFFF] transition-colors hover:border-[#70BFFF]/50"
              title={`DOI: ${publication.doi}`}
            >
              doi:{publication.doi}
            </a>
          ) : publication.arxivId ? (
            <a
              href={`https://arxiv.org/abs/${encodeURIComponent(publication.arxivId)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[#28364D] bg-[#0B1020]/70 px-2 py-1 font-mono text-[11px] text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/50"
            >
              arXiv:{publication.arxivId}
            </a>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {safePdfUrl ? (
            <a
              href={safePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#55D6BE]/35 bg-[#55D6BE]/10 px-2.5 py-1.5 text-xs font-medium text-[#55D6BE] transition-colors hover:bg-[#55D6BE]/20"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              PDF
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => toggleSavedPublication(publication)}
            aria-label={
              saved
                ? `Remove ${publication.title} from library`
                : `Save ${publication.title} to library`
            }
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

          {primaryHref ? (
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open external record for ${publication.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#28364D] bg-[#111A2E] text-[#A5B1C5] transition-colors hover:border-[#55D6BE]/50 hover:text-[#55D6BE]"
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
