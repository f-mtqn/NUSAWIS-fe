import { cn } from "@/utils/cn";

/** Tombol sekunder outline berbentuk pill (CTA sekunder di Beranda, Jelajahi, dan detail destinasi). */
export function outlinePillClasses(className?: string) {
  return cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-ink lg:h-10",
    "transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-strong",
    "focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
    className
  );
}
