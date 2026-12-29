import AdminIcon from "@/components/admin/shell/AdminIcon";
import { cn } from "@/utils/cn";

export default function Spinner({ className }: { className?: string }) {
  return <AdminIcon name="refresh" className={cn("h-4 w-4 shrink-0 animate-spin", className)} />;
}
