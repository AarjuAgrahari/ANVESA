import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ExploreWorkspace } from "@/components/explore/ExploreWorkspace";
import { ResearchCardSkeleton } from "@/components/ui/Skeleton";
import { buttonStyle } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Explore Feed",
  description:
    "Interactive conceptual learning threads and scientific discovery paths on ANVESA.",
};

function ExploreFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-3">
        <ResearchCardSkeleton />
        <ResearchCardSkeleton />
        <ResearchCardSkeleton />
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <div>
      <PageHeader
        badge="Conceptual Learning · Sample Paths"
        badgeTone="lavender"
        title="Interactive Research Feed"
        description="Follow structured scientific questions from foundational intuition to mathematical invariants and primary literature."
        action={
          <Link
            href="/lab"
            className={buttonStyle({ variant: "secondary", size: "md" })}
          >
            Open Research Lab
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <Suspense fallback={<ExploreFallback />}>
        <ExploreWorkspace />
      </Suspense>
    </div>
  );
}
