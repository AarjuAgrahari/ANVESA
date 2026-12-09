import Link from "next/link";
import type { Metadata } from "next";
import { FolderKanban, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonStyle } from "@/components/ui/Button";
import { SampleDataBadge } from "@/components/research/SampleDataBadge";
import { SAMPLE_PROJECTS } from "@/data/sampleResearch";

export const metadata: Metadata = {
  title: "Research Projects",
  description:
    "Organize multi-paper literature reviews, open questions, and synthesis notes in ANVESA.",
};

export default function ProjectsPage() {
  return (
    <div>
      <PageHeader
        badge="Research Projects · Preview"
        badgeTone="lavender"
        title="Research Projects"
        description="Group papers, equations, and laboratory experiments around an active research question."
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {SAMPLE_PROJECTS.map((project) => (
            <Card key={project.id} interactive className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="turquoise">{project.discipline}</Badge>
                <SampleDataBadge label={project.statusLabel} />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
                  {project.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#A5B1C5]">
                  {project.focusQuestion}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-[#28364D] pt-4 text-xs text-[#A5B1C5]">
                <span>{project.paperCount} sample references linked</span>
                <Link
                  href={`/discover?q=${encodeURIComponent(project.discipline)}`}
                  className="inline-flex items-center gap-1 font-medium text-[#55D6BE] hover:underline"
                >
                  Inspect papers
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>

        <EmptyState
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          title="Custom Project Creation — Planned"
          description="Creating, exporting, and syncing personal multi-paper workspaces with citation graphs and BibTeX export is scheduled for a later phase."
          action={
            <Link
              href="/library"
              className={buttonStyle({ variant: "secondary", size: "md" })}
            >
              View Guest Library
            </Link>
          }
        />
      </div>
    </div>
  );
}
