import { Suspense } from "react";
import type { Metadata } from "next";
import { PaperWorkspace } from "@/components/papers/PaperWorkspace";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Paper Intelligence",
  description:
    "Read, search, and inspect extracted sections, equations, and references from local PDF manuscripts.",
};

function PaperLoadingFallback() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-12 w-2/3" />
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 lg:col-span-3" />
        <Skeleton className="h-96 lg:col-span-6" />
        <Skeleton className="h-96 lg:col-span-3" />
      </div>
    </div>
  );
}

export default function PaperPage() {
  return (
    <Suspense fallback={<PaperLoadingFallback />}>
      <PaperWorkspace />
    </Suspense>
  );
}
