import type { ReactNode } from "react";
import WorkspacePageHeader from "@/components/shell/WorkspacePageHeader";
import { PENGUSAHA_HOME } from "@/lib/pengusaha-navigation";

/** Breadcrumb + judul + deskripsi Dashboard Usaha. */
export default function PengusahaPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <WorkspacePageHeader
      groupLabel="Dashboard Usaha"
      homeHref={PENGUSAHA_HOME}
      title={title}
      description={description}
      actions={actions}
    />
  );
}
