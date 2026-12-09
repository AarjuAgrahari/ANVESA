import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "turquoise"
  | "lavender"
  | "highlight"
  | "gold";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-[#111A2E] text-[#A5B1C5] border-[#28364D]",
  turquoise: "bg-[#55D6BE]/10 text-[#55D6BE] border-[#55D6BE]/30",
  lavender: "bg-[#A78BFA]/10 text-[#C4B5FD] border-[#A78BFA]/30",
  highlight: "bg-[#70BFFF]/10 text-[#70BFFF] border-[#70BFFF]/30",
  gold: "bg-[#E8C98A]/10 text-[#E8C98A] border-[#E8C98A]/30",
};

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
