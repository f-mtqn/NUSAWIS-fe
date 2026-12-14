import type { ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { cn } from "@/utils/cn";

/** Catatan informasi di bawah kartu (definisi metrik, cakupan data, dsb.). */
export default function InfoBanner({
  children,
  className,
  tone = "muted",
}: {
  children: ReactNode;
  className?: string;
  /** "muted" = abu-abu lembut, "primary" = sorotan definisi */
  tone?: "muted" | "primary";
}) {
  return (
    <aside
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm",
        tone === "primary"
          ? "border-primary/20 bg-primary-soft text-primary-strong"
          : "border-slate-200 bg-surface text-muted",
        className
      )}
    >
      <AdminIcon
        name="info"
        className={cn("mt-0.5 h-4 w-4 shrink-0", tone === "primary" ? "text-primary" : "text-slate-400")}
      />
      <div className="min-w-0">{children}</div>
    </aside>
  );
}
