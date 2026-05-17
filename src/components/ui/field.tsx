import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-700">
      <span className="font-medium tracking-[0.05em] text-[var(--ink-soft)] uppercase text-[11px]">
        {label}
      </span>
      {children}
      {error ? (
        <span className="text-xs font-medium text-rose-700">{error}</span>
      ) : hint ? (
        <span className="text-xs text-[var(--muted)]">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 rounded-2xl border border-[var(--paper-border)] bg-white/90 px-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgba(183,121,58,0.12)]",
        "h-11 rounded-2xl border border-[rgba(159,176,199,0.18)] bg-[rgba(13,27,46,0.88)] px-4 text-sm text-slate-100 shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgba(111,211,255,0.12)]",
        props.className,
      )}
      {...props}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 rounded-2xl border border-[var(--paper-border)] bg-white/90 px-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgba(183,121,58,0.12)]",
        "h-11 rounded-2xl border border-[rgba(159,176,199,0.18)] bg-[rgba(13,27,46,0.88)] px-4 text-sm text-slate-100 shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgba(111,211,255,0.12)]",
        props.className,
      )}
      {...props}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 rounded-2xl border border-[var(--paper-border)] bg-white/90 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgba(183,121,58,0.12)]",
        "min-h-28 rounded-2xl border border-[rgba(159,176,199,0.18)] bg-[rgba(13,27,46,0.88)] px-4 py-3 text-sm text-slate-100 shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgba(111,211,255,0.12)]",
        props.className,
      )}
      {...props}
    />
  );
}
