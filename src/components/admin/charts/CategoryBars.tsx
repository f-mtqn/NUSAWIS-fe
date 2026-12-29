import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { CategoryCount } from "@/types/admin";
import HorizontalBarChart from "./HorizontalBarChart";

/** Kartu "Destinasi per kategori" (Ringkasan & Statistik): jumlah destinasi terbit, bukan kunjungan. */
export default function CategoryBars({ categories, className }: { categories: CategoryCount[]; className?: string }) {
  const sorted = [...categories].sort((a, b) => b.count - a.count);
  const hasData = sorted.some((c) => c.count > 0);

  return (
    <SectionCard
      id="kategori"
      title="Destinasi per kategori"
      description="Jumlah destinasi yang sudah terbit · data saat ini, tidak mengikuti periode"
      className={className}
    >
      {!hasData ? (
        <EmptyState
          icon={<AdminIcon name="table" className="h-8 w-8" />}
          title="Belum ada destinasi terbit"
          description="Terbitkan destinasi agar sebarannya per kategori tampil di sini."
        />
      ) : (
        <HorizontalBarChart
          ariaLabel="Jumlah destinasi terbit per kategori"
          showShare
          items={sorted.map((c) => ({ id: c.id, label: c.name, value: c.count }))}
        />
      )}
    </SectionCard>
  );
}
