import type { ReactNode } from "react";

/** Judul + subjudul section Beranda. `id` dipakai untuk aria-labelledby. */
export default function SectionHeader({
  id,
  title,
  description,
  action,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h2 id={id} className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
          {title}
        </h2>
        {description && <p className="mt-2 text-[15px] text-muted sm:text-base">{description}</p>}
      </div>
      {action}
    </div>
  );
}
