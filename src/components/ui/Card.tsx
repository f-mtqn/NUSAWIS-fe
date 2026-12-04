import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Wadah kartu dasar: border lembut + bayangan tipis. */
export function Card({
  as: Tag = "section",
  className,
  children,
  ...props
}: {
  as?: "section" | "article" | "div";
  className?: string;
  children: ReactNode;
} & HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={cn("rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]", className)}
      {...props}
    >
      {children}
    </Tag>
  );
}

/**
 * Kartu bagian dengan judul, deskripsi, aksi di kanan atas, dan footer.
 * Dipakai oleh semua blok di halaman admin agar ritme visual konsisten.
 */
export function SectionCard({
  id,
  title,
  description,
  actions,
  footer,
  className,
  bodyClassName,
  children,
}: {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  const headingId = `${id}-judul`;
  return (
    <Card aria-labelledby={headingId} className={cn("flex flex-col", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </header>
      <div className={cn("flex-1 px-4 py-4 sm:px-6", bodyClassName)}>{children}</div>
      {footer && (
        <footer className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-4 py-3 sm:px-6">
          {footer}
        </footer>
      )}
    </Card>
  );
}
