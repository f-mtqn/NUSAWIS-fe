import CrowdBadge from "@/components/public/CrowdBadge";
import type { CrowdLevel } from "@/types/admin";

export default function CrowdLevelBadge({ level, className }: { level: CrowdLevel; className?: string }) {
  return <CrowdBadge level={level} className={className} />;
}
