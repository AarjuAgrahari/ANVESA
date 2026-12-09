import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  children: ReactNode;
}

export function Card({
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#28364D] bg-[#17243A]/90 shadow-[0_10px_30px_-15px_rgba(4,8,20,0.75)]",
        interactive &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3A4E6E] hover:bg-[#192840]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
