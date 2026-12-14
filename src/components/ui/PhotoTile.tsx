"use client";

import Image from "next/image";
import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { cn } from "@/utils/cn";

/**
 * Foto destinasi dengan cadangan rapi: bila URL kosong atau gagal dimuat
 * (mis. offline), tampil gradien lembut + ikon, bukan kotak "X".
 * URL blob:/data: memakai <img> agar pratinjau berkas lokal tetap bekerja.
 */
export default function PhotoTile({
  src,
  alt,
  sizes,
  className,
  imageClassName,
  priority = false,
  fallbackLabel,
}: {
  src?: string;
  alt: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);
  const showFallback = !src || failed;
  const isLocal = Boolean(src && (src.startsWith("blob:") || src.startsWith("data:")));

  return (
    <div className={cn("relative overflow-hidden bg-slate-100", className)}>
      {showFallback ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary-soft via-slate-50 to-primary-muted text-primary/60"
        >
          <div className="flex flex-col items-center gap-2 px-3 text-center">
            <AdminIcon name="image" className="h-8 w-8" strokeWidth={1.4} />
            <span className="text-[11px] font-medium leading-snug sm:text-xs">{fallbackLabel ?? alt}</span>
          </div>
        </div>
      ) : isLocal ? (
        // eslint-disable-next-line @next/next/no-img-element -- pratinjau blob:/data: lokal
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imageClassName)}
        />
      ) : (
        <Image
          src={src!}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
          className={cn("object-cover", imageClassName)}
        />
      )}
    </div>
  );
}
