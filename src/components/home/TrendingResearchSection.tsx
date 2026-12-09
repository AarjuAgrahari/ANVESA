"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ResearchCard } from "@/components/research/ResearchCard";
import { SampleDataBadge } from "@/components/research/SampleDataBadge";
import { SAMPLE_TRENDING_PAPERS } from "@/data/sampleResearch";
import { motionTokens } from "@/styles/tokens";

export function TrendingResearchSection() {
  return (
    <section
      aria-labelledby="trending-research-heading"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="trending-research-heading"
              className="font-display text-2xl font-semibold text-[#F3F5FA] sm:text-[1.75rem]"
            >
              Trending Research
            </h2>
            <SampleDataBadge label="Sample Dataset" />
          </div>
          <p className="max-w-2xl text-sm text-[#A5B1C5]">
            Illustrative sample papers spanning quantum architecture,
            astrophysics, and mathematical biology. Live academic indexing is
            planned for the API integration phase.
          </p>
        </div>

        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55D6BE] transition-colors hover:text-[#7CE6D3]"
        >
          Browse full sample corpus
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_TRENDING_PAPERS.map((paper, index) => (
          <motion.div
            key={paper.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              duration: motionTokens.durations.base,
              delay: index * 0.05,
              ease: motionTokens.easeOutExpo,
            }}
          >
            <ResearchCard paper={paper} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
