"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/utils/cn";
import CategoryIcon from "./CategoryIcon";

/**
 * Gambar destinasi dengan cadangan rapi: bila URL kosong atau gagal dimuat
 * (mis. offline), tampil gradien lembut + ikon kategori, bukan kotak "X".
 */
export default function DestinationImage({
  src,
  alt,
  categoryId,
  sizes,
  className,
  imageClassName,
  priority = false,
}: {
  src?: string;
  alt: string;
  categoryId: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** Prioritaskan gambar utama (LCP) di halaman detail. */
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const showFallback = !src || failed;

  return (
    <div className={cn("relative overflow-hidden bg-slate-100", className)}>
      {showFallback ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-soft via-slate-50 to-primary-muted text-primary/60"
        >
          <CategoryIcon id={categoryId} className="h-12 w-12" strokeWidth={1.2} />
        </div>
      ) : (
        <Image
          src={src}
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
