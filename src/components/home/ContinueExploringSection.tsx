"use client";

import Link from "next/link";
import { ArrowRight, BookmarkCheck, History, Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SampleDataBadge } from "@/components/research/SampleDataBadge";
import { SAMPLE_CONTINUATION_THREADS } from "@/data/sampleResearch";
import { useGuestSession } from "@/lib/guest-session";
import { cn } from "@/lib/utils";

const accentBorder: Record<"turquoise" | "lavender" | "highlight", string> = {
  turquoise: "border-t-[#55D6BE]",
  lavender: "border-t-[#A78BFA]",
  highlight: "border-t-[#70BFFF]",
};

export function ContinueExploringSection() {
  const { savedPaperIds, savedPublications, recentQueries } = useGuestSession();
  const totalSaved = savedPaperIds.length + savedPublications.length;

  return (
    <section
      aria-labelledby="continue-exploring-heading"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="continue-exploring-heading"
              className="font-display text-2xl font-semibold text-[#F3F5FA] sm:text-[1.75rem]"
            >
              Continue Exploring
            </h2>
            <SampleDataBadge label="Sample Paths" />
          </div>
          <p className="max-w-2xl text-sm text-[#A5B1C5]">
            Pick up structured conceptual threads as a guest—no sign-in
            required. Your saved papers and recent queries stay local to this
            browser.
          </p>
        </div>

        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55D6BE] transition-colors hover:text-[#7CE6D3]"
        >
          Open interactive feed
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Local Guest Continuity Banner when user has saved items or queries */}
      {totalSaved > 0 || recentQueries.length > 0 ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#28364D] bg-[#111A2E]/90 px-5 py-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#A5B1C5]">
            {totalSaved > 0 ? (
              <Link
                href="/library"
                className="inline-flex items-center gap-1.5 font-medium text-[#55D6BE] hover:underline"
              >
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                {totalSaved} saved {totalSaved === 1 ? "paper" : "papers"} in
                Guest Library
              </Link>
            ) : null}

            {recentQueries.length > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                Recent search:{" "}
                <Link
                  href={`/discover?q=${encodeURIComponent(recentQueries[0])}`}
                  className="text-[#F3F5FA] underline decoration-[#28364D] underline-offset-4 hover:decoration-[#55D6BE]"
                >
                  {recentQueries[0]}
                </Link>
              </span>
            ) : null}
          </div>

          <Badge tone="turquoise">Guest Session</Badge>
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-3">
        {SAMPLE_CONTINUATION_THREADS.map((thread) => (
          <Link key={thread.id} href={thread.href} className="group block h-full">
            <Card
              interactive
              className={cn(
                "flex h-full flex-col justify-between border-t-2 p-6",
                accentBorder[thread.accent]
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#A5B1C5]">
                    {thread.discipline}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#7B89A3]">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    {thread.conceptCount} concepts
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-[#F3F5FA] transition-colors group-hover:text-[#55D6BE]">
                  {thread.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#A5B1C5]">
                  “{thread.question}”
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#28364D]/80 pt-4 text-xs">
                <span className="text-[#7B89A3]">{thread.lastStepLabel}</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#55D6BE]">
                  Resume
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
