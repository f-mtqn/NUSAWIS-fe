import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import type { SectionId } from "./types";

/** Kartu satu bagian form dengan nomor langkah, judul, dan deskripsi singkat. */
export default function FormSection({
  id,
  step,
  title,
  description,
  children,
}: {
  id: SectionId;
  step: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const headingId = `bagian-${id}-judul`;
  return (
    <Card aria-labelledby={headingId} id={`bagian-${id}`} className="scroll-mt-24 p-4 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong"
        >
          {step}
        </span>
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
      </header>
      <div className="space-y-5">{children}</div>
    </Card>
  );
}
