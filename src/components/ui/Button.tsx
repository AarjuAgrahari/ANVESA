import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "subtle";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#55D6BE] text-[#0B1020] font-semibold hover:bg-[#6BE2CC] active:bg-[#46C2AC] shadow-sm shadow-[#55D6BE]/10 border border-transparent",
  secondary:
    "bg-[#17243A] text-[#F3F5FA] font-medium border border-[#28364D] hover:border-[#55D6BE]/55 hover:bg-[#1C2B45]",
  subtle:
    "bg-[#111A2E] text-[#A5B1C5] font-medium border border-[#28364D] hover:text-[#F3F5FA] hover:border-[#384A69]",
  ghost:
    "bg-transparent text-[#A5B1C5] font-medium border border-transparent hover:text-[#F3F5FA] hover:bg-[#17243A]/70",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm sm:text-base rounded-xl gap-2.5",
};

export function buttonStyle({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none select-none",
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyle({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}
