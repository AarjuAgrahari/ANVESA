import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

interface PageHeaderProps {
  badge?: string;
  badgeTone?: BadgeTone;
  title: string;
  description: string;
  action?: ReactNode;
}

export function PageHeader({
  badge,
  badgeTone = "turquoise",
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <div className="border-b border-[#28364D]/80 bg-[#111A2E]/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:px-6 sm:py-12 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div className="max-w-2xl space-y-3">
          {badge ? <Badge tone={badgeTone}>{badge}</Badge> : null}
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F3F5FA] sm:text-4xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-[#A5B1C5] sm:text-base">
            {description}
          </p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}
