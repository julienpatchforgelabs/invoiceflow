import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-strong)] text-slate-950 shadow-[0_18px_34px_rgba(22,124,170,0.28)] hover:bg-[var(--accent)]",
  secondary:
    "bg-[rgba(10,23,39,0.82)] text-[var(--foreground)] ring-1 ring-[rgba(159,176,199,0.18)] hover:bg-[rgba(15,33,54,0.96)]",
  ghost:
    "bg-transparent text-[var(--ink-soft)] hover:bg-[rgba(111,211,255,0.08)]",
  danger: "bg-rose-700 text-white hover:bg-rose-800",
};

export function Button({
  className,
  children,
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-2xl px-4 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
