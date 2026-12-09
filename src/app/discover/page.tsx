import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { DiscoverWorkspace } from "@/components/discover/DiscoverWorkspace";
import { ResearchCardSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Discover Research",
  description:
    "Search genuine academic literature across OpenAlex, arXiv, and Crossref with DOI deduplication and preprint distinction.",
};

function DiscoverSkeletonGrid() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ResearchCardSkeleton />
        <ResearchCardSkeleton />
        <ResearchCardSkeleton />
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <div>
      <PageHeader
        badge="OpenAlex · arXiv · Crossref"
        badgeTone="turquoise"
        title="Discover Research"
        description="Search real academic publications by keyword, paper title, topic, or research question—with DOI deduplication, open-access links, and clear distinction between preprints and peer-reviewed works."
      />
      <Suspense fallback={<DiscoverSkeletonGrid />}>
        <DiscoverWorkspace />
      </Suspense>
    </div>
  );
}
