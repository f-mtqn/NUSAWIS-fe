import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { ReactNode } from "react";
import type { CategoryVisits } from "@/types/admin";
import HorizontalBarChart from "./HorizontalBarChart";

/** Kartu "Kategori terpopuler" (Ringkasan & Statistik). Kategori teratas disorot warna utama. */
export default function CategoryBars({
  categories,
  description,
  footer,
  className,
}: {
  categories: CategoryVisits[];
  description: string;
  footer?: ReactNode;
  className?: string;
}) {
  const sorted = [...categories].sort((a, b) => b.visits - a.visits);
  const hasData = sorted.some((c) => c.visits > 0);

  return (
    <SectionCard
      id="kategori"
      title="Kategori terpopuler"
      description={description}
      footer={hasData ? footer : undefined}
      className={className}
    >
      {!hasData ? (
        <EmptyState
          icon={<AdminIcon name="table" className="h-8 w-8" />}
          title="Belum ada kunjungan per kategori"
          description="Data akan tampil setelah ada kunjungan pada periode ini."
        />
      ) : (
        <HorizontalBarChart
          ariaLabel={`Kunjungan per kategori, ${description}`}
          showShare
          items={sorted.map((c) => ({ id: c.id, label: c.name, value: c.visits }))}
        />
      )}
    </SectionCard>
  );
}
