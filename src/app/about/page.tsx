import Link from "next/link";
import type { Metadata } from "next";
import { Compass, Layers, ShieldCheck, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { buttonStyle } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About ANVESA",
  description:
    "Product vision, open-source engineering principles, and guest-first architecture of ANVESA.",
};

const PILLARS = [
  {
    icon: Compass,
    title: "Rigorous Discovery",
    description:
      "Designed for deep inquiry rather than shallow chat snippets—connecting research questions, equations, and primary literature.",
  },
  {
    icon: Layers,
    title: "Interactive Understanding",
    description:
      "Pairs conceptual explanations with live browser-native simulations so learners can test intuition directly.",
  },
  {
    icon: ShieldCheck,
    title: "Open & Honest Architecture",
    description:
      "Built on free, open-source web technologies with zero fake AI responses and explicit labeling of sample datasets vs. live APIs.",
  },
  {
    icon: BookOpen,
    title: "Guest-First Workspace",
    description:
      "Visitors can explore, filter, and save sample papers immediately without sign-in walls. Optional accounts can layer on seamlessly later.",
  },
] as const;

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        badge="Explore Beyond What You Know"
        badgeTone="gold"
        title="About ANVESA"
        description="ANVESA is a scientific research and learning environment built to unite academic discovery, interactive laboratories, and a calm personal workspace."
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} className="p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#28364D] bg-[#111A2E] text-[#55D6BE]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#F3F5FA]">
                  {pillar.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#A5B1C5]">
                  {pillar.description}
                </p>
              </Card>
            );
          })}
        </div>

        <Card className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
              Ready to explore the initial workspace?
            </h2>
            <p className="text-sm text-[#A5B1C5]">
              Search live academic literature in Discover or test wave
              superposition inside the Research Lab.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/discover"
              className={buttonStyle({ variant: "primary", size: "md" })}
            >
              Discover Research
            </Link>
            <Link
              href="/lab"
              className={buttonStyle({ variant: "secondary", size: "md" })}
            >
              Research Lab
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
