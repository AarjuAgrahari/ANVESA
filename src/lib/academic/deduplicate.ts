import type {
  AcademicPublication,
  PublicationKind,
  SearchSortOption,
} from "@/types/research";
import { normalizeTitleForDedup } from "@/lib/academic/normalize";

const KIND_PRIORITY: Record<PublicationKind, number> = {
  "peer-reviewed": 5,
  proceedings: 4,
  book: 3,
  preprint: 2,
  unknown: 1,
};

function mergeOpenAccess(
  a: AcademicPublication["openAccess"],
  b: AcademicPublication["openAccess"]
): AcademicPublication["openAccess"] {
  const isOpenAccess =
    a.isOpenAccess === true || b.isOpenAccess === true
      ? true
      : (a.isOpenAccess ?? b.isOpenAccess);

  return {
    isOpenAccess,
    status: a.status ?? b.status,
    pdfUrl: a.pdfUrl ?? b.pdfUrl,
    landingUrl: a.landingUrl ?? b.landingUrl,
  };
}

function mergeTwoPublications(
  primary: AcademicPublication,
  incoming: AcademicPublication
): AcademicPublication {
  const primaryRank = KIND_PRIORITY[primary.publicationKind];
  const incomingRank = KIND_PRIORITY[incoming.publicationKind];
  const preferred = incomingRank > primaryRank ? incoming : primary;
  const secondary = preferred === primary ? incoming : primary;

  const mergedSources = Array.from(
    new Set([...primary.sources, ...incoming.sources])
  );

  const bestAbstract =
    (primary.abstract?.length ?? 0) >= (incoming.abstract?.length ?? 0)
      ? primary.abstract
      : incoming.abstract;

  const bestAuthors =
    preferred.authors.length >= secondary.authors.length
      ? preferred.authors
      : secondary.authors;

  const maxCitations =
    primary.citedByCount !== null || incoming.citedByCount !== null
      ? Math.max(primary.citedByCount ?? 0, incoming.citedByCount ?? 0)
      : null;

  return {
    ...preferred,
    id: primary.doi
      ? `doi:${primary.doi}`
      : incoming.doi
        ? `doi:${incoming.doi}`
        : primary.id,
    authors: bestAuthors,
    abstract: bestAbstract ?? secondary.abstract,
    publicationDate: preferred.publicationDate ?? secondary.publicationDate,
    publicationYear: preferred.publicationYear ?? secondary.publicationYear,
    venue: preferred.venue ?? secondary.venue,
    doi: preferred.doi ?? secondary.doi,
    arxivId: preferred.arxivId ?? secondary.arxivId,
    url: preferred.url ?? secondary.url,
    sources: mergedSources,
    openAccess: mergeOpenAccess(preferred.openAccess, secondary.openAccess),
    citedByCount: maxCitations,
    relevanceScore: Math.max(primary.relevanceScore, incoming.relevanceScore),
  };
}

export function deduplicatePublications(items: AcademicPublication[]): {
  publications: AcademicPublication[];
  deduplicatedCount: number;
} {
  const result: AcademicPublication[] = [];
  const doiIndex = new Map<string, number>();
  const arxivIndex = new Map<string, number>();
  const titleIndex = new Map<string, number>();
  let deduplicatedCount = 0;

  for (const item of items) {
    let matchedIdx: number | undefined;

    if (item.doi && doiIndex.has(item.doi)) {
      matchedIdx = doiIndex.get(item.doi);
    } else if (item.arxivId && arxivIndex.has(item.arxivId)) {
      matchedIdx = arxivIndex.get(item.arxivId);
    } else {
      const normalizedTitle = normalizeTitleForDedup(item.title);
      if (normalizedTitle.length >= 20 && titleIndex.has(normalizedTitle)) {
        const candidateIdx = titleIndex.get(normalizedTitle)!;
        const candidate = result[candidateIdx];
        const yearDiff =
          candidate.publicationYear !== null && item.publicationYear !== null
            ? Math.abs(candidate.publicationYear - item.publicationYear)
            : 0;
        if (yearDiff <= 1) {
          matchedIdx = candidateIdx;
        }
      }
    }

    if (matchedIdx !== undefined) {
      const merged = mergeTwoPublications(result[matchedIdx], item);
      result[matchedIdx] = merged;
      if (merged.doi) doiIndex.set(merged.doi, matchedIdx);
      if (merged.arxivId) arxivIndex.set(merged.arxivId, matchedIdx);
      deduplicatedCount += 1;
    } else {
      const idx = result.length;
      result.push(item);
      if (item.doi) doiIndex.set(item.doi, idx);
      if (item.arxivId) arxivIndex.set(item.arxivId, idx);
      const normalizedTitle = normalizeTitleForDedup(item.title);
      if (normalizedTitle.length >= 20 && !titleIndex.has(normalizedTitle)) {
        titleIndex.set(normalizedTitle, idx);
      }
    }
  }

  return { publications: result, deduplicatedCount };
}

export function sortPublications(
  items: AcademicPublication[],
  sort: SearchSortOption
): AcademicPublication[] {
  const copy = [...items];

  if (sort === "newest") {
    return copy.sort((a, b) => {
      const dateA = a.publicationDate ?? (a.publicationYear ? `${a.publicationYear}-00-00` : "");
      const dateB = b.publicationDate ?? (b.publicationYear ? `${b.publicationYear}-00-00` : "");
      if (dateB !== dateA) return dateB.localeCompare(dateA);
      return b.relevanceScore - a.relevanceScore;
    });
  }

  if (sort === "citations") {
    return copy.sort((a, b) => {
      const citA = a.citedByCount ?? -1;
      const citB = b.citedByCount ?? -1;
      if (citB !== citA) return citB - citA;
      return b.relevanceScore - a.relevanceScore;
    });
  }

  // Relevance: combine normalized per-source rank score + modest multi-source corroboration bonus
  return copy.sort((a, b) => {
    const scoreA = a.relevanceScore + (a.sources.length - 1) * 0.15;
    const scoreB = b.relevanceScore + (b.sources.length - 1) * 0.15;
    return scoreB - scoreA;
  });
}
