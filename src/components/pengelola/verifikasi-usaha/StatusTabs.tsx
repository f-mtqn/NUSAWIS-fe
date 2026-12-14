import Link from "next/link";
import type { BusinessStatusFilter } from "@/types/admin";
import { cn } from "@/utils/cn";

const TABS: { id: BusinessStatusFilter; label: string }[] = [
  { id: "ALL", label: "Semua" },
  { id: "PENDING", label: "PENDING" },
  { id: "APPROVED", label: "APPROVED" },
  { id: "REJECTED", label: "REJECTED" },
];

/** Tab filter status pengajuan; navigasi lewat URL agar bisa dibuka di tab baru. */
export default function StatusTabs({
  status,
  hrefForStatus,
}: {
  status: BusinessStatusFilter;
  hrefForStatus: (status: BusinessStatusFilter) => string;
}) {
  return (
    <nav aria-label="Saring status pengajuan">
      <ul className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = tab.id === status;
          return (
            <li key={tab.id}>
              <Link
                href={hrefForStatus(tab.id)}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors sm:px-4",
                  active
                    ? "border-primary bg-primary text-white shadow-sm hover:bg-primary-hover"
                    : "border-line bg-white text-primary hover:bg-primary-soft"
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
