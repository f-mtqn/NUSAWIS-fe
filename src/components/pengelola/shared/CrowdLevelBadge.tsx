import CrowdBadge from "@/components/public/CrowdBadge";
import type { CrowdLevel } from "@/types/admin";

/** Badge keramaian: simbol + warna + teks (tidak bergantung warna saja). */
export default function CrowdLevelBadge({ level, className }: { level: CrowdLevel; className?: string }) {
  return <CrowdBadge level={level} className={className} />;
}
