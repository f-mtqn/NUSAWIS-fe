import Link from "next/link";
import type { ReactNode } from "react";
import { ADMIN_HOME } from "@/lib/admin-navigation";

/** Breadcrumb + judul + deskripsi, seragam untuk semua halaman admin. */
export default function AdminPageHeader({
  title,
  description,
  crumbs = [],
  actions,
}: {
  title: string;
  description?: ReactNode;
  /** Crumb sebelum halaman saat ini (Admin selalu ada di depan) */
  crumbs?: { label: string; href: string }[];
  /** Aksi utama halaman (mis. tombol tambah). Di bawah deskripsi pada mobile, di kanan pada ≥sm. */
  actions?: ReactNode;
}) {
  const trail = [{ label: "Admin", href: ADMIN_HOME }, ...crumbs];

  return (
    <header className="mb-6 sm:mb-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
          {trail.map((c) => (
            <li key={c.href} className="flex items-center gap-1.5">
              <Link href={c.href} className="-mx-1 -my-1.5 inline-flex min-h-11 items-center rounded px-1 hover:text-primary hover:underline lg:my-0 lg:min-h-8">
                {c.label}
              </Link>
              <span aria-hidden="true">/</span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-ink">
            {title}
          </li>
        </ol>
      </nav>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {description && <div className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{description}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2 [&>*]:max-sm:flex-1">{actions}</div>}
      </div>
    </header>
  );
}
