"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowRight, Compass, Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyle } from "@/components/ui/Button";
import { SampleDataBadge } from "@/components/research/SampleDataBadge";
import {
  FEATURED_DISCOVERY,
  SAMPLE_CONTINUATION_THREADS,
} from "@/data/sampleResearch";
import { cn } from "@/lib/utils";

const TOPIC_SLUG_TO_ID: Record<string, string> = {
  "geometry-of-quantum-states": "thread-berry-phase",
  "reading-distant-atmospheres": "thread-transit-inversion",
  "invariants-and-differential-equations": "thread-variational-conservation",
};

export function ExploreWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic") ?? "";
  const activeThreadId = TOPIC_SLUG_TO_ID[topicParam] ?? null;

  const activeThread =
    SAMPLE_CONTINUATION_THREADS.find((t) => t.id === activeThreadId) ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Active Thread Spotlight when arriving from Continue Exploring */}
      {activeThread ? (
        <Card className="border-[#55D6BE]/40 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge tone="turquoise">Active Path</Badge>
              <Badge tone="neutral">{activeThread.discipline}</Badge>
            </div>
            <SampleDataBadge label={activeThread.lastStepLabel} />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F3F5FA]">
            {activeThread.title}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#A5B1C5] sm:text-base">
            Guiding question: “{activeThread.question}”
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`/discover?q=${encodeURIComponent(activeThread.title)}`}
              className={buttonStyle({ variant: "primary", size: "sm" })}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Search Live Papers on This Topic
            </Link>
            <button
              type="button"
              onClick={() => router.replace("/explore")}
              className="text-xs font-medium text-[#A5B1C5] hover:text-[#F3F5FA] cursor-pointer"
            >
              Clear active filter
            </button>
          </div>
        </Card>
      ) : null}

      {/* Highlighted Inquiry */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Badge tone="gold">Featured Thread</Badge>
            <Badge tone="neutral">{FEATURED_DISCOVERY.discipline}</Badge>
          </div>
          <SampleDataBadge label="Illustrative Guide" />
        </div>

        <h2 className="mt-4 font-display text-2xl font-semibold text-[#F3F5FA]">
          {FEATURED_DISCOVERY.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#A5B1C5] sm:text-base">
          {FEATURED_DISCOVERY.summary}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {FEATURED_DISCOVERY.keyInsights.map((step, index) => (
            <div
              key={step}
              className="space-y-2 rounded-xl border border-[#28364D] bg-[#0B1020]/70 p-4"
            >
              <span className="font-mono text-xs text-[#55D6BE]">
                Step 0{index + 1}
              </span>
              <p className="text-xs leading-relaxed text-[#A5B1C5]">{step}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/discover?q=${encodeURIComponent("Bulk-boundary correspondence topological insulators")}`}
            className={buttonStyle({ variant: "secondary", size: "sm" })}
          >
            Search Primary Literature
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Card>

      {/* Thread Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
            Guided Inquiry Threads
          </h2>
          <span className="text-xs text-[#7B89A3]">
            Dynamic graph recommendations planned
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SAMPLE_CONTINUATION_THREADS.map((thread) => {
            const isSelected = thread.id === activeThreadId;
            return (
              <Card
                key={thread.id}
                interactive
                className={cn(
                  "flex flex-col justify-between p-6",
                  isSelected && "border-[#55D6BE]/60 bg-[#192840]"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="turquoise">{thread.discipline}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-[#7B89A3]">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      {thread.conceptCount} steps
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#F3F5FA]">
                    {thread.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A5B1C5]">
                    {thread.question}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#28364D] pt-4">
                  <span className="text-xs text-[#7B89A3]">
                    {thread.lastStepLabel}
                  </span>
                  <Link
                    href={`/discover?q=${encodeURIComponent(thread.title)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#55D6BE] hover:underline"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Search papers
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
