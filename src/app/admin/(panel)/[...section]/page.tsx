import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { ADMIN_HOME, ADMIN_PLACEHOLDER_PAGES } from "@/lib/admin-navigation";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";

/**
 * Placeholder ringan untuk halaman admin yang belum dibangun (di luar lingkup
 * fitur Ringkasan). Hanya path yang terdaftar di admin-navigation yang valid;
 * selain itu → 404. Hapus entri di sini saat halaman aslinya dibuat.
 */

export function generateStaticParams() {
  return ADMIN_PLACEHOLDER_PAGES.map((p) => ({
    section: p.href.slice(`${ADMIN_HOME}/`.length).split("/"),
  }));
}

export default function AdminPlaceholderPage(props: PageProps<"/admin/[...section]">) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <PlaceholderContent {...props} />
    </Suspense>
  );
}

async function PlaceholderContent({ params, searchParams }: PageProps<"/admin/[...section]">) {
  await requireWorkspaceSession("admin");
  const { section } = await params;
  const query = await searchParams;
  const href = `${ADMIN_HOME}/${section.join("/")}`;
  const page = ADMIN_PLACEHOLDER_PAGES.find((p) => p.href === href);
  if (!page) notFound();

  const context = Object.entries(query).filter(([, v]) => typeof v === "string") as [string, string][];

  return (
    <>
      <AdminPageHeader title={page.label} description={page.description} />
      <Card className="flex flex-col items-center px-6 py-12 text-center sm:py-16">
        <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
          <AdminIcon name={page.icon} className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Halaman sedang disiapkan</h2>
        <p className="mt-1 max-w-md text-sm text-muted">
          Fitur <strong className="font-semibold text-ink">{page.label}</strong> belum tersedia pada rancangan ini.
          Navigasi sudah terhubung sehingga halaman bisa langsung diisi nanti.
        </p>
        {context.length > 0 && (
          <ul aria-label="Konteks tautan" className="mt-4 flex flex-wrap justify-center gap-2">
            {context.map(([k, v]) => (
              <li key={k} className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700">
                {k}={v}
              </li>
            ))}
          </ul>
        )}
        <Link href={ADMIN_HOME} className={`${buttonClasses({ variant: "outline" })} mt-6`}>
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
          Kembali ke Ringkasan
        </Link>
      </Card>
    </>
  );
}
