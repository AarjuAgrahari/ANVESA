import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { WaveSuperpositionLab } from "@/components/lab/WaveSuperpositionLab";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LAB_MODULES } from "@/data/sampleResearch";

export const metadata: Metadata = {
  title: "Scientific Laboratory",
  description:
    "Interactive scientific simulations and upcoming mathematical notebooks on ANVESA.",
};

export default function LabPage() {
  return (
    <div>
      <PageHeader
        badge="Scientific Laboratory"
        badgeTone="turquoise"
        title="Interactive Research Lab"
        description="Explore physical models and mathematical intuition directly in your browser using open web standards—zero external API keys required."
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <WaveSuperpositionLab />

        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#F3F5FA]">
            Lab Module Directory
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {LAB_MODULES.map((mod) => (
              <Card key={mod.id} className="flex flex-col justify-between p-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      tone={
                        mod.status === "implemented" ? "turquoise" : "lavender"
                      }
                    >
                      {mod.status === "implemented" ? "Working" : "Planned"}
                    </Badge>
                    <span className="text-xs text-[#7B89A3]">
                      {mod.discipline}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#F3F5FA]">
                    {mod.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A5B1C5]">
                    {mod.description}
                  </p>
                </div>
                <p className="mt-5 border-t border-[#28364D] pt-3 text-xs text-[#7B89A3]">
                  {mod.interactiveNote}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
