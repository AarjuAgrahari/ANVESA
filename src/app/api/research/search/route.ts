import { NextResponse } from "next/server";
import type {
  AcademicSearchResponse,
  AcademicSource,
  SearchSortOption,
} from "@/types/research";
import { getCachedValue, setCachedValue } from "@/lib/academic/cache";
import {
  deduplicatePublications,
  sortPublications,
} from "@/lib/academic/deduplicate";
import {
  ALL_ACADEMIC_SOURCES,
  fetchBySource,
} from "@/lib/academic/sources";

const MAX_QUERY_LENGTH = 300;
const MAX_PAGE = 25;

function parseSources(raw: string | null): AcademicSource[] {
  if (!raw) return ALL_ACADEMIC_SOURCES;
  const parsed = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is AcademicSource =>
      ALL_ACADEMIC_SOURCES.includes(s as AcademicSource)
    );
  return parsed.length > 0 ? Array.from(new Set(parsed)) : ALL_ACADEMIC_SOURCES;
}

function parseYear(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number.parseInt(raw, 10);
  const maxYear = new Date().getUTCFullYear() + 1;
  if (!Number.isFinite(num) || num < 1800 || num > maxYear) return undefined;
  return num;
}

function parseSort(raw: string | null): SearchSortOption {
  if (raw === "newest" || raw === "citations" || raw === "relevance") {
    return raw;
  }
  return "relevance";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") ?? "").trim();

  if (!rawQuery) {
    return NextResponse.json(
      { error: "Please provide a search query in the `q` parameter." },
      { status: 400 }
    );
  }

  const query = rawQuery.slice(0, MAX_QUERY_LENGTH);
  const sources = parseSources(searchParams.get("sources"));
  let yearFrom = parseYear(searchParams.get("yearFrom"));
  let yearTo = parseYear(searchParams.get("yearTo"));
  if (yearFrom && yearTo && yearFrom > yearTo) {
    [yearFrom, yearTo] = [yearTo, yearFrom];
  }

  const sort = parseSort(searchParams.get("sort"));
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page =
    Number.isFinite(rawPage) && rawPage >= 1
      ? Math.min(rawPage, MAX_PAGE)
      : 1;

  const perPage = sources.length === 1 ? 12 : 8;

  const cacheKey = JSON.stringify({
    q: query.toLowerCase(),
    sources: [...sources].sort(),
    yearFrom: yearFrom ?? null,
    yearTo: yearTo ?? null,
    sort,
    page,
    perPage,
  });

  const cached = getCachedValue<AcademicSearchResponse>(cacheKey);
  if (cached) {
    return NextResponse.json(
      { ...cached, cached: true },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  }

  const settled = await Promise.all(
    sources.map((source) =>
      fetchBySource(source, {
        query,
        yearFrom,
        yearTo,
        sort,
        page,
        perPage,
      })
    )
  );

  const sourceStatuses = settled.map((entry) => entry.status);
  const anySucceeded = sourceStatuses.some((s) => s.ok);
  const anyRateLimited = sourceStatuses.some((s) => s.rateLimited);

  if (!anySucceeded) {
    return NextResponse.json(
      {
        error: anyRateLimited
          ? "Upstream academic APIs are currently rate-limiting requests. Please try again shortly."
          : "Unable to retrieve results from external academic APIs right now.",
        sourceStatuses,
      },
      { status: anyRateLimited ? 429 : 502 }
    );
  }

  const combinedItems = settled.flatMap((entry) => entry.items);
  const { publications, deduplicatedCount } =
    deduplicatePublications(combinedItems);
  const sorted = sortPublications(publications, sort);
  const hasMore = settled.some((entry) => entry.hasMore) && page < MAX_PAGE;

  const payload: AcademicSearchResponse = {
    query,
    page,
    pageSize: perPage,
    hasMore,
    results: sorted,
    sourceStatuses,
    deduplicatedCount,
    cached: false,
  };

  setCachedValue(cacheKey, payload);

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
