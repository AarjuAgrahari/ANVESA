"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  Compass,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { PublicationCard } from "@/components/research/PublicationCard";
import { ResearchCard } from "@/components/research/ResearchCard";
import { SampleDataBadge } from "@/components/research/SampleDataBadge";
import { ResearchCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  SAMPLE_SEARCH_PROMPTS,
  SAMPLE_TRENDING_PAPERS,
} from "@/data/sampleResearch";
import { deduplicatePublications } from "@/lib/academic/deduplicate";
import { useGuestSession } from "@/lib/guest-session";
import type {
  AcademicPublication,
  AcademicSearchResponse,
  AcademicSource,
  SearchSortOption,
  SourceQueryStatus,
} from "@/types/research";
import { cn } from "@/lib/utils";

type SourceFilter = "all" | AcademicSource;
type TypeFilter = "all" | "peer-reviewed" | "preprint";
type YearPreset = "any" | "2y" | "5y" | "2020plus" | "custom";

interface CompletedSearchState {
  requestKey: string;
  query: string;
  results: AcademicPublication[];
  sourceStatuses: SourceQueryStatus[];
  deduplicatedCount: number;
  page: number;
  hasMore: boolean;
  cached: boolean;
  errorMessage: string | null;
}

const QUICK_DISCOVERY_TOPICS = [
  "Quantum error correction surface codes",
  "How do topological insulators protect edge states?",
  "Exoplanet transmission spectroscopy",
  "Optimal transport climate downscaling",
  "Transformer attention complexity bounds",
];

function parseSourceParam(raw: string | null): SourceFilter {
  if (raw === "openalex" || raw === "arxiv" || raw === "crossref") {
    return raw;
  }
  return "all";
}

function parseSortParam(raw: string | null): SearchSortOption {
  if (raw === "newest" || raw === "citations" || raw === "relevance") {
    return raw;
  }
  return "relevance";
}

function inferYearPreset(yearFrom: string, yearTo: string): YearPreset {
  if (!yearFrom && !yearTo) return "any";
  const currentYear = new Date().getUTCFullYear();
  if (yearFrom === String(currentYear - 1) && yearTo === String(currentYear)) {
    return "2y";
  }
  if (yearFrom === String(currentYear - 4) && yearTo === String(currentYear)) {
    return "5y";
  }
  if (yearFrom === "2020" && yearTo === String(currentYear)) {
    return "2020plus";
  }
  return "custom";
}

function resolveYearRange(
  preset: YearPreset,
  fromStr: string,
  toStr: string
): { yearFrom?: string; yearTo?: string } {
  const currentYear = new Date().getUTCFullYear();
  if (preset === "2y") {
    return { yearFrom: String(currentYear - 1), yearTo: String(currentYear) };
  }
  if (preset === "5y") {
    return { yearFrom: String(currentYear - 4), yearTo: String(currentYear) };
  }
  if (preset === "2020plus") {
    return { yearFrom: "2020", yearTo: String(currentYear) };
  }
  if (preset === "custom") {
    return {
      yearFrom: fromStr.trim() || undefined,
      yearTo: toStr.trim() || undefined,
    };
  }
  return {};
}

export function DiscoverWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { recordSearchQuery } = useGuestSession();

  const urlQuery = (searchParams.get("q") ?? "").trim();
  const sourceFilter = parseSourceParam(searchParams.get("source"));
  const sortOption = parseSortParam(searchParams.get("sort"));
  const urlYearFrom = searchParams.get("yearFrom") ?? "";
  const urlYearTo = searchParams.get("yearTo") ?? "";
  const urlYearPreset = inferYearPreset(urlYearFrom, urlYearTo);

  // Local input draft kept aligned with URL query changes without effect cascades
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  const [inputQuery, setInputQuery] = useState(urlQuery);
  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    setInputQuery(urlQuery);
  }

  const [syncedUrlYears, setSyncedUrlYears] = useState(
    `${urlYearFrom}|${urlYearTo}`
  );
  const [customRangeOpen, setCustomRangeOpen] = useState(
    urlYearPreset === "custom"
  );
  const [customYearFrom, setCustomYearFrom] = useState(urlYearFrom);
  const [customYearTo, setCustomYearTo] = useState(urlYearTo);
  const currentUrlYears = `${urlYearFrom}|${urlYearTo}`;
  if (currentUrlYears !== syncedUrlYears) {
    setSyncedUrlYears(currentUrlYears);
    setCustomYearFrom(urlYearFrom);
    setCustomYearTo(urlYearTo);
    setCustomRangeOpen(urlYearPreset === "custom");
  }

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [retryNonce, setRetryNonce] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [completedState, setCompletedState] =
    useState<CompletedSearchState | null>(null);
  const loadMoreAbortRef = useRef<AbortController | null>(null);

  const requestKey = urlQuery
    ? JSON.stringify({
      q: urlQuery,
      source: sourceFilter,
      sort: sortOption,
      yearFrom: urlYearFrom,
      yearTo: urlYearTo,
      retryNonce,
    })
    : null;

  useEffect(() => {
    if (!requestKey || !urlQuery) return;

    const controller = new AbortController();
    const apiUrl = new URL("/api/research/search", window.location.origin);
    apiUrl.searchParams.set("q", urlQuery);
    apiUrl.searchParams.set("sort", sortOption);
    apiUrl.searchParams.set("page", "1");
    if (sourceFilter !== "all") apiUrl.searchParams.set("sources", sourceFilter);
    if (urlYearFrom) apiUrl.searchParams.set("yearFrom", urlYearFrom);
    if (urlYearTo) apiUrl.searchParams.set("yearTo", urlYearTo);

    fetch(apiUrl.toString(), { signal: controller.signal })
      .then(async (res) => {
        const data = (await res.json()) as Partial<AcademicSearchResponse> & {
          error?: string;
        };
        if (controller.signal.aborted) return;

        if (!res.ok) {
          setCompletedState({
            requestKey,
            query: urlQuery,
            results: [],
            sourceStatuses: data.sourceStatuses ?? [],
            deduplicatedCount: 0,
            page: 1,
            hasMore: false,
            cached: false,
            errorMessage:
              data.error ?? "Unable to fetch results from academic APIs.",
          });
          return;
        }

        setCompletedState({
          requestKey,
          query: data.query ?? urlQuery,
          results: data.results ?? [],
          sourceStatuses: data.sourceStatuses ?? [],
          deduplicatedCount: data.deduplicatedCount ?? 0,
          page: data.page ?? 1,
          hasMore: Boolean(data.hasMore),
          cached: Boolean(data.cached),
          errorMessage: null,
        });
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setCompletedState({
          requestKey,
          query: urlQuery,
          results: [],
          sourceStatuses: [],
          deduplicatedCount: 0,
          page: 1,
          hasMore: false,
          cached: false,
          errorMessage:
            "Network error while contacting ANVESA search service. Please try again.",
        });
      });

    return () => {
      controller.abort();
      loadMoreAbortRef.current?.abort();
    };
  }, [requestKey, urlQuery, sourceFilter, sortOption, urlYearFrom, urlYearTo]);

  const loading = Boolean(requestKey) && completedState?.requestKey !== requestKey;
  const activeState =
    requestKey && completedState?.requestKey === requestKey
      ? completedState
      : null;

  const results = useMemo(() => activeState?.results ?? [], [activeState]);
  const sourceStatuses = activeState?.sourceStatuses ?? [];
  const deduplicatedCount = activeState?.deduplicatedCount ?? 0;
  const page = activeState?.page ?? 1;
  const hasMore = activeState?.hasMore ?? false;
  const errorMessage = activeState?.errorMessage ?? null;
  const wasCached = activeState?.cached ?? false;
  const activeQuery = urlQuery;
  const activeYearPreset: YearPreset = customRangeOpen
    ? "custom"
    : urlYearPreset;

  function pushSearchState({
    q,
    src,
    sort,
    preset,
    fromStr,
    toStr,
  }: {
    q: string;
    src: SourceFilter;
    sort: SearchSortOption;
    preset: YearPreset;
    fromStr: string;
    toStr: string;
  }) {
    const trimmed = q.trim();
    if (trimmed) {
      recordSearchQuery(trimmed);
    }

    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (src !== "all") params.set("source", src);
    if (sort !== "relevance") params.set("sort", sort);

    const { yearFrom, yearTo } = resolveYearRange(preset, fromStr, toStr);
    if (yearFrom) params.set("yearFrom", yearFrom);
    if (yearTo) params.set("yearTo", yearTo);

    const qs = params.toString();
    router.replace(qs ? `/discover?${qs}` : "/discover");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushSearchState({
      q: inputQuery,
      src: sourceFilter,
      sort: sortOption,
      preset: activeYearPreset,
      fromStr: customYearFrom,
      toStr: customYearTo,
    });
  }

  function handleSourceChange(nextSource: SourceFilter) {
    const q = inputQuery.trim() || activeQuery;
    pushSearchState({
      q,
      src: nextSource,
      sort: sortOption,
      preset: activeYearPreset,
      fromStr: customYearFrom,
      toStr: customYearTo,
    });
  }

  function handleSortChange(nextSort: SearchSortOption) {
    const q = inputQuery.trim() || activeQuery;
    pushSearchState({
      q,
      src: sourceFilter,
      sort: nextSort,
      preset: activeYearPreset,
      fromStr: customYearFrom,
      toStr: customYearTo,
    });
  }

  function handleYearPresetChange(nextPreset: YearPreset) {
    if (nextPreset === "custom") {
      setCustomRangeOpen(true);
      return;
    }
    setCustomRangeOpen(false);
    const q = inputQuery.trim() || activeQuery;
    pushSearchState({
      q,
      src: sourceFilter,
      sort: sortOption,
      preset: nextPreset,
      fromStr: "",
      toStr: "",
    });
  }

  function handleResetAll() {
    setInputQuery("");
    setCustomRangeOpen(false);
    setCustomYearFrom("");
    setCustomYearTo("");
    setTypeFilter("all");
    router.replace("/discover");
  }

  async function handleLoadMore() {
    if (!requestKey || !activeQuery || loadingMore || !hasMore) return;
    loadMoreAbortRef.current?.abort();
    const controller = new AbortController();
    loadMoreAbortRef.current = controller;
    setLoadingMore(true);

    const apiUrl = new URL("/api/research/search", window.location.origin);
    apiUrl.searchParams.set("q", activeQuery);
    apiUrl.searchParams.set("sort", sortOption);
    apiUrl.searchParams.set("page", String(page + 1));
    if (sourceFilter !== "all") apiUrl.searchParams.set("sources", sourceFilter);
    if (urlYearFrom) apiUrl.searchParams.set("yearFrom", urlYearFrom);
    if (urlYearTo) apiUrl.searchParams.set("yearTo", urlYearTo);

    try {
      const res = await fetch(apiUrl.toString(), { signal: controller.signal });
      const data = (await res.json()) as Partial<AcademicSearchResponse> & {
        error?: string;
      };
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setCompletedState((prev) =>
          prev && prev.requestKey === requestKey
            ? {
              ...prev,
              hasMore: false,
              errorMessage:
                data.error ?? "Unable to load additional publications.",
            }
            : prev
        );
        return;
      }

      const incoming = data.results ?? [];
      setCompletedState((prev) => {
        if (!prev || prev.requestKey !== requestKey) return prev;
        const merged = deduplicatePublications([...prev.results, ...incoming]);
        return {
          ...prev,
          results: merged.publications,
          sourceStatuses: data.sourceStatuses ?? prev.sourceStatuses,
          deduplicatedCount:
            prev.deduplicatedCount +
            (data.deduplicatedCount ?? 0) +
            merged.deduplicatedCount,
          page: data.page ?? prev.page + 1,
          hasMore: Boolean(data.hasMore),
        };
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setCompletedState((prev) =>
        prev && prev.requestKey === requestKey
          ? {
            ...prev,
            errorMessage:
              "Network error while loading additional publications.",
          }
          : prev
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoadingMore(false);
      }
    }
  }

  const visibleResults = useMemo(() => {
    if (typeFilter === "all") return results;
    if (typeFilter === "preprint") {
      return results.filter((item) => item.publicationKind === "preprint");
    }
    return results.filter((item) => item.publicationKind === "peer-reviewed");
  }, [results, typeFilter]);

  const preprintCount = useMemo(
    () => results.filter((item) => item.publicationKind === "preprint").length,
    [results]
  );
  const peerReviewedCount = useMemo(
    () =>
      results.filter((item) => item.publicationKind === "peer-reviewed").length,
    [results]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Universal Academic Search Form */}
      <div className="space-y-4">
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="Search OpenAlex, arXiv, and Crossref"
          className="flex flex-col gap-2 rounded-2xl border border-[#28364D] bg-[#111A2E] p-2 shadow-[0_18px_45px_-24px_rgba(4,8,20,0.9)] focus-within:border-[#55D6BE]/70 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-3 px-3 py-1.5">
            <Search
              className="h-4 w-4 shrink-0 text-[#55D6BE]"
              aria-hidden="true"
            />
            <label htmlFor="discover-search-input" className="sr-only">
              Search keywords, paper titles, topics, or research questions
            </label>
            <input
              id="discover-search-input"
              type="search"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Search keywords, paper titles, topics, or research questions..."
              className="w-full bg-transparent text-sm text-[#F3F5FA] placeholder:text-[#7B89A3] focus:outline-none sm:text-base"
            />
          </div>

          <div className="flex items-center gap-2">
            {inputQuery ||
              sourceFilter !== "all" ||
              sortOption !== "relevance" ||
              activeYearPreset !== "any" ? (
              <Button variant="ghost" size="sm" onClick={handleResetAll}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </Button>
            ) : null}
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!inputQuery.trim() || loading}
            >
              {loading ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Searching
                </>
              ) : (
                "Search Literature"
              )}
            </Button>
          </div>
        </form>

        {/* Filter Controls: Source, Year, Relevance */}
        <div className="grid gap-4 rounded-2xl border border-[#28364D] bg-[#111A2E]/75 p-4 lg:grid-cols-12 lg:items-center">
          {/* Source Filter */}
          <div className="flex flex-wrap items-center gap-2 lg:col-span-5">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#A5B1C5]">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Source:
            </span>
            {(
              [
                { id: "all", label: "All Sources" },
                { id: "openalex", label: "OpenAlex" },
                { id: "arxiv", label: "arXiv" },
                { id: "crossref", label: "Crossref" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSourceChange(opt.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                  sourceFilter === opt.id
                    ? "border-[#55D6BE]/60 bg-[#55D6BE]/15 text-[#55D6BE]"
                    : "border-[#28364D] bg-[#0B1020]/60 text-[#A5B1C5] hover:border-[#384A69] hover:text-[#F3F5FA]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Publication Year Filter */}
          <div className="flex flex-wrap items-center gap-2 lg:col-span-4">
            <span className="text-xs font-medium text-[#A5B1C5]">Year:</span>
            {(
              [
                { id: "any", label: "Any" },
                { id: "2y", label: "Last 2y" },
                { id: "5y", label: "Last 5y" },
                { id: "2020plus", label: "2020+" },
                { id: "custom", label: "Range" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleYearPresetChange(opt.id)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  activeYearPreset === opt.id
                    ? "border-[#A78BFA]/60 bg-[#A78BFA]/15 text-[#C4B5FD]"
                    : "border-[#28364D] bg-[#0B1020]/60 text-[#A5B1C5] hover:border-[#384A69] hover:text-[#F3F5FA]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Sort / Relevance */}
          <div className="flex items-center gap-2 lg:col-span-3 lg:justify-end">
            <label
              htmlFor="discover-sort-select"
              className="text-xs font-medium text-[#A5B1C5]"
            >
              Sort:
            </label>
            <select
              id="discover-sort-select"
              value={sortOption}
              onChange={(e) =>
                handleSortChange(e.target.value as SearchSortOption)
              }
              className="rounded-lg border border-[#28364D] bg-[#0B1020] px-2.5 py-1.5 text-xs font-medium text-[#F3F5FA] focus:border-[#55D6BE] focus:outline-none cursor-pointer"
            >
              <option value="relevance">Relevance</option>
              <option value="newest">Newest First</option>
              <option value="citations">Most Cited</option>
            </select>
          </div>

          {/* Custom Year Range Inputs */}
          {activeYearPreset === "custom" ? (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#28364D]/80 pt-3 lg:col-span-12">
              <label
                htmlFor="year-from-input"
                className="text-xs text-[#A5B1C5]"
              >
                From year:
              </label>
              <input
                id="year-from-input"
                type="number"
                min={1800}
                max={2030}
                placeholder="e.g. 2018"
                value={customYearFrom}
                onChange={(e) => setCustomYearFrom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    pushSearchState({
                      q: inputQuery.trim() || activeQuery,
                      src: sourceFilter,
                      sort: sortOption,
                      preset: "custom",
                      fromStr: customYearFrom,
                      toStr: customYearTo,
                    });
                  }
                }}
                className="w-24 rounded-lg border border-[#28364D] bg-[#0B1020] px-2.5 py-1 text-xs text-[#F3F5FA] placeholder:text-[#7B89A3]"
              />
              <label
                htmlFor="year-to-input"
                className="text-xs text-[#A5B1C5]"
              >
                To year:
              </label>
              <input
                id="year-to-input"
                type="number"
                min={1800}
                max={2030}
                placeholder="e.g. 2026"
                value={customYearTo}
                onChange={(e) => setCustomYearTo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    pushSearchState({
                      q: inputQuery.trim() || activeQuery,
                      src: sourceFilter,
                      sort: sortOption,
                      preset: "custom",
                      fromStr: customYearFrom,
                      toStr: customYearTo,
                    });
                  }
                }}
                className="w-24 rounded-lg border border-[#28364D] bg-[#0B1020] px-2.5 py-1 text-xs text-[#F3F5FA] placeholder:text-[#7B89A3]"
              />
              <Button
                variant="secondary"
                size="sm"
                disabled={!customYearFrom.trim() && !customYearTo.trim()}
                onClick={() =>
                  pushSearchState({
                    q: inputQuery.trim() || activeQuery,
                    src: sourceFilter,
                    sort: sortOption,
                    preset: "custom",
                    fromStr: customYearFrom,
                    toStr: customYearTo,
                  })
                }
              >
                Apply Years
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Source Status & Deduplication Bar */}
      {activeQuery && !loading && sourceStatuses.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#28364D] bg-[#111A2E]/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {sourceStatuses.map((st) => (
              <span
                key={st.source}
                title={st.error ?? `${st.label}: ${st.count} records retrieved`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs",
                  st.ok
                    ? "border-[#55D6BE]/30 bg-[#55D6BE]/5 text-[#A5B1C5]"
                    : st.rateLimited
                      ? "border-[#E8C98A]/40 bg-[#E8C98A]/10 text-[#E8C98A]"
                      : "border-[#A78BFA]/40 bg-[#A78BFA]/10 text-[#C4B5FD]"
                )}
              >
                {st.ok ? (
                  <CheckCircle2
                    className="h-3 w-3 text-[#55D6BE]"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                )}
                <span className="font-medium text-[#F3F5FA]">{st.label}:</span>
                {st.ok ? (
                  <span>{st.count}</span>
                ) : st.rateLimited ? (
                  <span>Rate limited</span>
                ) : (
                  <span>Unavailable</span>
                )}
              </span>
            ))}

            {deduplicatedCount > 0 ? (
              <span className="text-xs text-[#7B89A3]">
                · {deduplicatedCount} duplicate{" "}
                {deduplicatedCount === 1 ? "record" : "records"} merged
              </span>
            ) : null}
            {wasCached ? (
              <span className="text-xs text-[#7B89A3]">· Cached</span>
            ) : null}
          </div>

          {/* Peer-Reviewed vs Preprint Filter */}
          {results.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `All (${results.length})` },
                  {
                    id: "peer-reviewed",
                    label: `Peer-Reviewed (${peerReviewedCount})`,
                  },
                  { id: "preprint", label: `Preprints (${preprintCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    typeFilter === tab.id
                      ? "border-[#55D6BE]/50 bg-[#17243A] text-[#55D6BE]"
                      : "border-[#28364D] bg-transparent text-[#A5B1C5] hover:text-[#F3F5FA]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Error State */}
      {errorMessage ? (
        <EmptyState
          icon={
            <AlertTriangle
              className="h-5 w-5 text-[#E8C98A]"
              aria-hidden="true"
            />
          }
          title="Could not complete live search"
          description={errorMessage}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setRetryNonce((n) => n + 1)}
            >
              Retry Search
            </Button>
          }
        />
      ) : loading ? (
        <div
          aria-live="polite"
          aria-label="Searching academic repositories"
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <ResearchCardSkeleton />
          <ResearchCardSkeleton />
          <ResearchCardSkeleton />
          <ResearchCardSkeleton />
          <ResearchCardSkeleton />
          <ResearchCardSkeleton />
        </div>
      ) : !activeQuery ? (
        <div className="space-y-12">
          <div className="rounded-2xl border border-[#28364D] bg-[#111A2E]/75 p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <Badge tone="turquoise">
                <Compass className="h-3 w-3" aria-hidden="true" />
                Live Multi-Source Search Ready
              </Badge>
              <h2 className="pt-2 font-display text-xl font-semibold text-[#F3F5FA]">
                Query OpenAlex, arXiv, and Crossref together
              </h2>
              <p className="text-sm text-[#A5B1C5]">
                Enter a topic, paper title, or research question above—or start
                with one of these scientific queries:
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                ...QUICK_DISCOVERY_TOPICS,
                ...SAMPLE_SEARCH_PROMPTS.slice(0, 2),
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    setInputQuery(topic);
                    pushSearchState({
                      q: topic,
                      src: sourceFilter,
                      sort: sortOption,
                      preset: activeYearPreset,
                      fromStr: customYearFrom,
                      toStr: customYearTo,
                    });
                  }}
                  className="rounded-full border border-[#28364D] bg-[#17243A]/80 px-3.5 py-1.5 text-xs font-medium text-[#A5B1C5] transition-colors hover:border-[#55D6BE]/55 hover:text-[#F3F5FA] cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-lg font-semibold text-[#F3F5FA]">
                  Sample Corpus Reference Cards
                </h2>
                <SampleDataBadge />
              </div>
              <span className="text-xs text-[#7B89A3]">
                Illustrative examples shown until you run a live search above
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SAMPLE_TRENDING_PAPERS.slice(0, 3).map((paper) => (
                <ResearchCard key={paper.id} paper={paper} />
              ))}
            </div>
          </div>
        </div>
      ) : visibleResults.length === 0 ? (
        <EmptyState
          title="No matching publications found"
          description={
            results.length > 0
              ? "Results were retrieved, but none match the selected Peer-Reviewed / Preprint filter."
              : `No records matched "${activeQuery}" with the current source and year filters.`
          }
          action={
            results.length > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setTypeFilter("all")}
              >
                Show All {results.length} Retrieved Papers
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={handleResetAll}>
                Clear Search & Filters
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleResults.map((publication) => (
              <PublicationCard key={publication.id} publication={publication} />
            ))}
          </div>

          {hasMore ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                size="lg"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Loading More Publications...
                  </>
                ) : (
                  <>
                    Load More Publications
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
