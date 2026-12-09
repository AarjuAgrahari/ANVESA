import type {
  AcademicPublication,
  AcademicSource,
  PublicationKind,
  SearchSortOption,
  SourceQueryStatus,
} from "@/types/research";
import {
  buildArxivQueryExpression,
  extractArxivId,
  formatDateParts,
  normalizeDoi,
  reconstructOpenAlexAbstract,
  stripMarkup,
} from "@/lib/academic/normalize";

export interface SourceSearchParams {
  query: string;
  yearFrom?: number;
  yearTo?: number;
  sort: SearchSortOption;
  page: number;
  perPage: number;
}

export interface SourceFetchResult {
  status: SourceQueryStatus;
  items: AcademicPublication[];
  hasMore: boolean;
}

const POLITE_USER_AGENT =
  "ANVESA/0.1 (Scientific Research Platform; mailto:research@anvesa.org)";
const UPSTREAM_TIMEOUT_MS = 8500;

function kindLabel(kind: PublicationKind): string {
  switch (kind) {
    case "peer-reviewed":
      return "Peer-Reviewed";
    case "preprint":
      return "Preprint";
    case "proceedings":
      return "Proceedings";
    case "book":
      return "Book / Chapter";
    default:
      return "Publication";
  }
}

/* -------------------------------------------------------------------------- */
/*                                  OpenAlex                                  */
/* -------------------------------------------------------------------------- */

interface OpenAlexWork {
  id?: string;
  doi?: string | null;
  title?: string | null;
  display_name?: string | null;
  publication_year?: number | null;
  publication_date?: string | null;
  type?: string | null;
  cited_by_count?: number | null;
  ids?: {
    openalex?: string;
    doi?: string;
    pmid?: string;
  };
  primary_location?: {
    landing_page_url?: string | null;
    pdf_url?: string | null;
    source?: {
      display_name?: string | null;
      type?: string | null;
    } | null;
  } | null;
  best_oa_location?: {
    landing_page_url?: string | null;
    pdf_url?: string | null;
  } | null;
  open_access?: {
    is_oa?: boolean;
    oa_status?: string | null;
    oa_url?: string | null;
  } | null;
  authorships?: Array<{
    author?: {
      display_name?: string | null;
    } | null;
  }>;
  abstract_inverted_index?: Record<string, number[]> | null;
}

interface OpenAlexResponse {
  meta?: { count?: number };
  results?: OpenAlexWork[];
}

export async function fetchOpenAlex(
  params: SourceSearchParams
): Promise<SourceFetchResult> {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", params.query);
  url.searchParams.set("page", String(params.page));
  url.searchParams.set("per-page", String(params.perPage));
  url.searchParams.set(
    "select",
    [
      "id",
      "doi",
      "title",
      "display_name",
      "publication_year",
      "publication_date",
      "type",
      "cited_by_count",
      "ids",
      "primary_location",
      "best_oa_location",
      "open_access",
      "authorships",
      "abstract_inverted_index",
    ].join(",")
  );

  if (params.yearFrom || params.yearTo) {
    const from = params.yearFrom ?? 1800;
    const to = params.yearTo ?? new Date().getUTCFullYear() + 1;
    url.searchParams.set("filter", `publication_year:${from}-${to}`);
  }

  if (params.sort === "newest") {
    url.searchParams.set("sort", "publication_date:desc");
  } else if (params.sort === "citations") {
    url.searchParams.set("sort", "cited_by_count:desc");
  } else {
    url.searchParams.set("sort", "relevance_score:desc");
  }

  if (process.env.OPENALEX_API_KEY) {
    url.searchParams.set("api_key", process.env.OPENALEX_API_KEY);
  }

  try {
    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": POLITE_USER_AGENT,
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });

    if (response.status === 429) {
      return {
        status: {
          source: "openalex",
          label: "OpenAlex",
          ok: false,
          count: 0,
          totalAvailable: null,
          rateLimited: true,
          error: "OpenAlex daily/rate limit reached. Try again shortly.",
        },
        items: [],
        hasMore: false,
      };
    }

    if (!response.ok) {
      return {
        status: {
          source: "openalex",
          label: "OpenAlex",
          ok: false,
          count: 0,
          totalAvailable: null,
          rateLimited: false,
          error: `OpenAlex returned HTTP ${response.status}`,
        },
        items: [],
        hasMore: false,
      };
    }

    const data = (await response.json()) as OpenAlexResponse;
    const works = data.results ?? [];
    const total = data.meta?.count ?? null;

    const items: AcademicPublication[] = [];
    works.forEach((work, index) => {
      const title = stripMarkup(work.display_name ?? work.title);
      if (!title) return;

      const doi = normalizeDoi(work.doi ?? work.ids?.doi);
      const landingUrl =
        work.best_oa_location?.landing_page_url ??
        work.primary_location?.landing_page_url ??
        work.open_access?.oa_url ??
        (doi ? `https://doi.org/${doi}` : work.id ?? null);

      const arxivId =
        extractArxivId(landingUrl) ??
        extractArxivId(work.primary_location?.pdf_url) ??
        extractArxivId(doi?.includes("arxiv.") ? doi.replace("10.48550/arxiv.", "") : null);

      const sourceType = work.primary_location?.source?.type?.toLowerCase();
      const workType = work.type?.toLowerCase();
      let publicationKind: PublicationKind = "unknown";
      if (workType === "preprint" || sourceType === "repository") {
        publicationKind = "preprint";
      } else if (sourceType === "conference" || workType === "proceedings-article") {
        publicationKind = "proceedings";
      } else if (workType === "book" || workType === "book-chapter") {
        publicationKind = "book";
      } else if (
        workType === "article" ||
        workType === "review" ||
        sourceType === "journal"
      ) {
        publicationKind = "peer-reviewed";
      }

      const authors = (work.authorships ?? [])
        .map((a) => a.author?.display_name?.trim())
        .filter((name): name is string => Boolean(name));

      const pdfUrl =
        work.best_oa_location?.pdf_url ??
        work.primary_location?.pdf_url ??
        null;

      items.push({
        id: doi
          ? `doi:${doi}`
          : arxivId
            ? `arxiv:${arxivId}`
            : `openalex:${work.id ?? `${params.page}-${index}`}`,
        title,
        authors,
        abstract: reconstructOpenAlexAbstract(work.abstract_inverted_index),
        publicationDate: work.publication_date ?? (work.publication_year ? String(work.publication_year) : null),
        publicationYear: work.publication_year ?? null,
        venue: work.primary_location?.source?.display_name?.trim() || null,
        doi,
        arxivId,
        url: landingUrl,
        sources: ["openalex"],
        primarySource: "openalex",
        publicationKind,
        publicationKindLabel: kindLabel(publicationKind),
        openAccess: {
          isOpenAccess:
            typeof work.open_access?.is_oa === "boolean"
              ? work.open_access.is_oa
              : null,
          status: work.open_access?.oa_status ?? null,
          pdfUrl,
          landingUrl,
        },
        citedByCount:
          typeof work.cited_by_count === "number" ? work.cited_by_count : null,
        relevanceScore: Math.max(0.1, 1 - index * 0.04),
        isSampleData: false,
      });
    });

    return {
      status: {
        source: "openalex",
        label: "OpenAlex",
        ok: true,
        count: items.length,
        totalAvailable: total,
        rateLimited: false,
      },
      items,
      hasMore:
        total !== null
          ? params.page * params.perPage < total
          : items.length >= params.perPage,
    };
  } catch (err) {
    return {
      status: {
        source: "openalex",
        label: "OpenAlex",
        ok: false,
        count: 0,
        totalAvailable: null,
        rateLimited: false,
        error:
          err instanceof Error && err.name === "TimeoutError"
            ? "OpenAlex request timed out."
            : "Failed to reach OpenAlex API.",
      },
      items: [],
      hasMore: false,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                                    arXiv                                   */
/* -------------------------------------------------------------------------- */

function getTagContent(block: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return match ? match[1] : null;
}

function getAllTagContents(block: string, tag: string): string[] {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const values: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(block)) !== null) {
    values.push(match[1]);
  }
  return values;
}

function parseAttributes(tagString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)\s*=\s*["']([^"']*)["']/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(tagString)) !== null) {
    attrs[match[1].toLowerCase()] = match[2];
  }
  return attrs;
}

export async function fetchArxiv(
  params: SourceSearchParams
): Promise<SourceFetchResult> {
  const start = (params.page - 1) * params.perPage;
  let searchQuery = buildArxivQueryExpression(params.query);

  if (params.yearFrom || params.yearTo) {
    const fromYear = params.yearFrom ?? 1991;
    const toYear = params.yearTo ?? new Date().getUTCFullYear() + 1;
    searchQuery = `(${searchQuery}) AND submittedDate:[${fromYear}01010000 TO ${toYear}12312359]`;
  }

  const url = new URL("https://export.arxiv.org/api/query");
  url.searchParams.set("search_query", searchQuery);
  url.searchParams.set("start", String(start));
  url.searchParams.set("max_results", String(params.perPage));
  url.searchParams.set(
    "sortBy",
    params.sort === "newest" ? "submittedDate" : "relevance"
  );
  url.searchParams.set("sortOrder", "descending");

  try {
    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/atom+xml, application/xml, text/xml",
        "User-Agent": POLITE_USER_AGENT,
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });

    if (response.status === 429 || response.status === 503) {
      return {
        status: {
          source: "arxiv",
          label: "arXiv",
          ok: false,
          count: 0,
          totalAvailable: null,
          rateLimited: true,
          error: "arXiv temporarily throttled requests. Try again in a moment.",
        },
        items: [],
        hasMore: false,
      };
    }

    if (!response.ok) {
      return {
        status: {
          source: "arxiv",
          label: "arXiv",
          ok: false,
          count: 0,
          totalAvailable: null,
          rateLimited: false,
          error: `arXiv returned HTTP ${response.status}`,
        },
        items: [],
        hasMore: false,
      };
    }

    const xml = await response.text();
    const totalMatch = xml.match(
      /<opensearch:totalResults[^>]*>(\d+)<\/opensearch:totalResults>/i
    );
    const totalAvailable = totalMatch ? Number(totalMatch[1]) : null;

    const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
    const items: AcademicPublication[] = [];

    entryMatches.forEach((entryXml, index) => {
      const title = stripMarkup(getTagContent(entryXml, "title"));
      if (!title) return;

      const rawId = stripMarkup(getTagContent(entryXml, "id"));
      const arxivId = extractArxivId(rawId);
      const summary = stripMarkup(getTagContent(entryXml, "summary"));
      const publishedRaw = stripMarkup(getTagContent(entryXml, "published"));
      const publicationDate = publishedRaw ? publishedRaw.slice(0, 10) : null;
      const publicationYear = publicationDate
        ? Number(publicationDate.slice(0, 4))
        : null;

      const authorBlocks = getAllTagContents(entryXml, "author");
      const authors = authorBlocks
        .map((block) => stripMarkup(getTagContent(block, "name")))
        .filter((name): name is string => Boolean(name));

      const rawDoi = stripMarkup(getTagContent(entryXml, "arxiv:doi"));
      const doi = normalizeDoi(rawDoi);
      const journalRef = stripMarkup(
        getTagContent(entryXml, "arxiv:journal_ref")
      );

      let primaryCategory: string | null = null;
      const categoryTag = entryXml.match(/<arxiv:primary_category\b[^>]*\/?>/i);
      if (categoryTag) {
        const attrs = parseAttributes(categoryTag[0]);
        primaryCategory = attrs.term ?? null;
      }

      let pdfUrl: string | null = null;
      let absUrl: string | null = rawId;
      const linkTags = entryXml.match(/<link\b[^>]*\/?>/gi) ?? [];
      for (const linkTag of linkTags) {
        const attrs = parseAttributes(linkTag);
        if (attrs.title === "pdf" && attrs.href) {
          pdfUrl = attrs.href.replace(/^http:\/\//i, "https://");
        } else if (attrs.rel === "alternate" && attrs.href) {
          absUrl = attrs.href.replace(/^http:\/\//i, "https://");
        }
      }

      if (!pdfUrl && arxivId) {
        pdfUrl = `https://arxiv.org/pdf/${arxivId}`;
      }

      const venue = journalRef
        ? `${journalRef} (via arXiv)`
        : primaryCategory
          ? `arXiv · ${primaryCategory}`
          : "arXiv";

      items.push({
        id: doi
          ? `doi:${doi}`
          : arxivId
            ? `arxiv:${arxivId}`
            : `arxiv:${params.page}-${index}`,
        title,
        authors,
        abstract: summary,
        publicationDate,
        publicationYear: Number.isFinite(publicationYear)
          ? publicationYear
          : null,
        venue,
        doi,
        arxivId,
        url: absUrl,
        sources: ["arxiv"],
        primarySource: "arxiv",
        publicationKind: "preprint",
        publicationKindLabel: journalRef
          ? "Preprint (Journal Ref)"
          : "Preprint",
        openAccess: {
          isOpenAccess: true,
          status: "green",
          pdfUrl,
          landingUrl: absUrl,
        },
        citedByCount: null,
        relevanceScore: Math.max(0.1, 0.98 - index * 0.04),
        isSampleData: false,
      });
    });

    return {
      status: {
        source: "arxiv",
        label: "arXiv",
        ok: true,
        count: items.length,
        totalAvailable,
        rateLimited: false,
      },
      items,
      hasMore:
        totalAvailable !== null
          ? start + items.length < totalAvailable
          : items.length >= params.perPage,
    };
  } catch (err) {
    return {
      status: {
        source: "arxiv",
        label: "arXiv",
        ok: false,
        count: 0,
        totalAvailable: null,
        rateLimited: false,
        error:
          err instanceof Error && err.name === "TimeoutError"
            ? "arXiv request timed out."
            : "Failed to reach arXiv API.",
      },
      items: [],
      hasMore: false,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                                  Crossref                                  */
/* -------------------------------------------------------------------------- */

interface CrossrefAuthor {
  given?: string;
  family?: string;
  name?: string;
}

interface CrossrefItem {
  DOI?: string;
  title?: string[];
  author?: CrossrefAuthor[];
  abstract?: string;
  "container-title"?: string[];
  type?: string;
  subtype?: string;
  URL?: string;
  "is-referenced-by-count"?: number;
  "published-print"?: { "date-parts"?: number[][] };
  "published-online"?: { "date-parts"?: number[][] };
  issued?: { "date-parts"?: number[][] };
  created?: { "date-parts"?: number[][] };
  link?: Array<{
    URL?: string;
    "content-type"?: string;
  }>;
  license?: Array<{
    URL?: string;
  }>;
}

interface CrossrefResponse {
  message?: {
    "total-results"?: number;
    items?: CrossrefItem[];
  };
}

export async function fetchCrossref(
  params: SourceSearchParams
): Promise<SourceFetchResult> {
  const offset = (params.page - 1) * params.perPage;
  const url = new URL("https://api.crossref.org/works");
  url.searchParams.set("query", params.query);
  url.searchParams.set("rows", String(params.perPage));
  url.searchParams.set("offset", String(offset));
  url.searchParams.set(
    "select",
    [
      "DOI",
      "title",
      "author",
      "abstract",
      "container-title",
      "type",
      "URL",
      "is-referenced-by-count",
      "published-print",
      "published-online",
      "issued",
      "created",
      "link",
      "license",
    ].join(",")
  );

  if (params.yearFrom || params.yearTo) {
    const filters: string[] = [];
    if (params.yearFrom) filters.push(`from-pub-date:${params.yearFrom}-01-01`);
    if (params.yearTo) filters.push(`until-pub-date:${params.yearTo}-12-31`);
    url.searchParams.set("filter", filters.join(","));
  }

  if (params.sort === "newest") {
    url.searchParams.set("sort", "published");
    url.searchParams.set("order", "desc");
  } else if (params.sort === "citations") {
    url.searchParams.set("sort", "is-referenced-by-count");
    url.searchParams.set("order", "desc");
  } else {
    url.searchParams.set("sort", "relevance");
  }

  try {
    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": POLITE_USER_AGENT,
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });

    if (response.status === 429) {
      return {
        status: {
          source: "crossref",
          label: "Crossref",
          ok: false,
          count: 0,
          totalAvailable: null,
          rateLimited: true,
          error: "Crossref rate limit reached. Try again shortly.",
        },
        items: [],
        hasMore: false,
      };
    }

    if (!response.ok) {
      return {
        status: {
          source: "crossref",
          label: "Crossref",
          ok: false,
          count: 0,
          totalAvailable: null,
          rateLimited: false,
          error: `Crossref returned HTTP ${response.status}`,
        },
        items: [],
        hasMore: false,
      };
    }

    const data = (await response.json()) as CrossrefResponse;
    const rawItems = data.message?.items ?? [];
    const totalAvailable = data.message?.["total-results"] ?? null;

    const items: AcademicPublication[] = [];
    rawItems.forEach((entry, index) => {
      const title = stripMarkup(entry.title?.[0]);
      if (!title) return;

      const doi = normalizeDoi(entry.DOI);
      const { date, year } = formatDateParts(
        entry["published-print"]?.["date-parts"] ??
          entry["published-online"]?.["date-parts"] ??
          entry.issued?.["date-parts"] ??
          entry.created?.["date-parts"]
      );

      const authors = (entry.author ?? [])
        .map((a) => {
          if (a.name) return a.name.trim();
          const joined = [a.given, a.family].filter(Boolean).join(" ").trim();
          return joined || null;
        })
        .filter((name): name is string => Boolean(name));

      const rawType = entry.type?.toLowerCase();
      let publicationKind: PublicationKind = "unknown";
      if (rawType === "posted-content") {
        publicationKind = "preprint";
      } else if (rawType === "journal-article") {
        publicationKind = "peer-reviewed";
      } else if (rawType === "proceedings-article") {
        publicationKind = "proceedings";
      } else if (
        rawType === "book" ||
        rawType === "book-chapter" ||
        rawType === "monograph"
      ) {
        publicationKind = "book";
      }

      const hasCcLicense = (entry.license ?? []).some((lic) =>
        lic.URL?.toLowerCase().includes("creativecommons.org")
      );
      const pdfLink =
        (entry.link ?? []).find(
          (l) => l["content-type"]?.toLowerCase() === "application/pdf"
        )?.URL ?? null;

      const landingUrl =
        entry.URL ?? (doi ? `https://doi.org/${doi}` : null);

      items.push({
        id: doi ? `doi:${doi}` : `crossref:${params.page}-${index}`,
        title,
        authors,
        abstract: stripMarkup(entry.abstract),
        publicationDate: date,
        publicationYear: year,
        venue: stripMarkup(entry["container-title"]?.[0]) ?? null,
        doi,
        arxivId: null,
        url: landingUrl,
        sources: ["crossref"],
        primarySource: "crossref",
        publicationKind,
        publicationKindLabel: kindLabel(publicationKind),
        openAccess: {
          isOpenAccess: hasCcLicense ? true : null,
          status: hasCcLicense ? "open-license" : null,
          pdfUrl: pdfLink,
          landingUrl,
        },
        citedByCount:
          typeof entry["is-referenced-by-count"] === "number"
            ? entry["is-referenced-by-count"]
            : null,
        relevanceScore: Math.max(0.1, 0.96 - index * 0.04),
        isSampleData: false,
      });
    });

    return {
      status: {
        source: "crossref",
        label: "Crossref",
        ok: true,
        count: items.length,
        totalAvailable,
        rateLimited: false,
      },
      items,
      hasMore:
        totalAvailable !== null
          ? offset + items.length < totalAvailable
          : items.length >= params.perPage,
    };
  } catch (err) {
    return {
      status: {
        source: "crossref",
        label: "Crossref",
        ok: false,
        count: 0,
        totalAvailable: null,
        rateLimited: false,
        error:
          err instanceof Error && err.name === "TimeoutError"
            ? "Crossref request timed out."
            : "Failed to reach Crossref API.",
      },
      items: [],
      hasMore: false,
    };
  }
}

export const ALL_ACADEMIC_SOURCES: AcademicSource[] = [
  "openalex",
  "arxiv",
  "crossref",
];

export function fetchBySource(
  source: AcademicSource,
  params: SourceSearchParams
): Promise<SourceFetchResult> {
  switch (source) {
    case "openalex":
      return fetchOpenAlex(params);
    case "arxiv":
      return fetchArxiv(params);
    case "crossref":
      return fetchCrossref(params);
  }
}
