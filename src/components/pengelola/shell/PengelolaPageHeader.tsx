import type { ReactNode } from "react";
import WorkspacePageHeader from "@/components/shell/WorkspacePageHeader";
import { PENGELOLA_HOME } from "@/lib/pengelola-navigation";

/** Breadcrumb + judul + deskripsi area Pengelola Wisata. */
export default function PengelolaPageHeader({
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
      groupLabel="Pengelola Wisata"
      homeHref={PENGELOLA_HOME}
      title={title}
      description={description}
      actions={actions}
    />
  );
}
