import Link from "next/link";
import { ArrowRight, Atom, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonStyle } from "@/components/ui/Button";
import { FEATURED_DISCOVERY } from "@/data/sampleResearch";

export function FeaturedDiscoverySection() {
  return (
    <section
      aria-labelledby="featured-discovery-heading"
      className="mx-auto max-w-6xl px-4 py-12 pb-20 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-[#28364D] bg-gradient-to-br from-[#17243A] via-[#111A2E] to-[#0B1020] p-7 sm:p-10">
        {/* Subtle restrained aurora corner wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(232, 201, 138, 0.35) 0%, rgba(167, 139, 250, 0.25) 45%, transparent 70%)",
          }}
        />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone="gold">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Featured Discovery
              </Badge>
              <Badge tone="neutral">{FEATURED_DISCOVERY.discipline}</Badge>
            </div>

            <div className="space-y-2.5">
              <h2
                id="featured-discovery-heading"
                className="font-display text-2xl font-semibold leading-tight text-[#F3F5FA] sm:text-3xl"
              >
                {FEATURED_DISCOVERY.title}
              </h2>
              <p className="text-base font-medium text-[#C4B5FD]">
                {FEATURED_DISCOVERY.subtitle}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#A5B1C5] sm:text-base">
              {FEATURED_DISCOVERY.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={FEATURED_DISCOVERY.href}
                className={buttonStyle({ variant: "primary", size: "md" })}
              >
                Open Research Lab
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/discover?q=Topological"
                className={buttonStyle({ variant: "secondary", size: "md" })}
              >
                Inspect Related Sample Papers
              </Link>
            </div>
          </div>

          {/* Right Scientific Concept Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#28364D] bg-[#0B1020]/80 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#28364D] pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#A5B1C5]">
                  <Atom className="h-4 w-4 text-[#55D6BE]" aria-hidden="true" />
                  Invariant Formulation
                </span>
                <span className="text-[11px] text-[#E8C98A]">Sample Note</span>
              </div>

              <div className="rounded-xl border border-[#28364D] bg-[#111A2E] px-4 py-3.5 text-center font-mono text-sm text-[#70BFFF]">
                {FEATURED_DISCOVERY.equationPreview}
              </div>

              <p className="text-xs leading-relaxed text-[#A5B1C5]">
                {FEATURED_DISCOVERY.equationCaption}
              </p>

              <ul className="space-y-2.5 border-t border-[#28364D] pt-4">
                {FEATURED_DISCOVERY.keyInsights.map((insight) => (
                  <li
                    key={insight}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#A5B1C5]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#55D6BE]"
                    />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
