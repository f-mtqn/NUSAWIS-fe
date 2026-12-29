import HorizontalBarChart from "@/components/admin/charts/HorizontalBarChart";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { KeywordCount } from "@/types/admin";

/** "Kata kunci teratas": yang paling sering diketik wisatawan di pencarian destinasi. */
export default function TopKeywordsCard({
  keywords,
  periodText,
  className,
}: {
  keywords: KeywordCount[];
  /** "20–26 Oktober 2026" */
  periodText: string;
  className?: string;
}) {
  return (
    <SectionCard
      id="kata-kunci"
      title="Kata kunci teratas"
      description={`Paling sering dicari wisatawan · ${periodText}`}
      className={className}
    >
      {keywords.length > 0 ? (
        <HorizontalBarChart
          ariaLabel={`Kata kunci pencarian teratas, ${periodText}`}
          items={keywords.map((k) => ({ id: k.keyword, label: k.keyword, value: k.count }))}
        />
      ) : (
        <EmptyState
          icon={<AdminIcon name="search" className="h-8 w-8" />}
          title="Belum ada kata kunci"
          description="Tidak ada pencarian dengan kata kunci pada periode ini."
        />
      )}
    </SectionCard>
  );
}
