import type { ReactNode } from "react";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#28364D] bg-[#111A2E]/70 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#28364D] bg-[#17243A] text-[#55D6BE]">
        {icon ?? <Compass className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-lg font-semibold text-[#F3F5FA]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A5B1C5]">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
