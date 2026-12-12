"use client";

import Form from "next/form";
import { useId, useRef, useState, type FormEvent } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import { cn } from "@/utils/cn";

/**
 * Pencarian pill bergaya "mengambang" (Beranda & Jelajahi). Memakai
 * <Form action="/jelajahi"> (GET), jadi tetap berfungsi tanpa JavaScript.
 * - Beranda: kueri kosong tidak dikirim (fokus kembali ke input).
 * - Jelajahi: `allowEmpty` agar kueri bisa dihapus; `hiddenFields` membawa
 *   filter aktif sehingga pencarian baru tidak menghapus filter (halaman → 1).
 * Isi awal dari `defaultValue`; beri `key` dari induk agar ikut berubah saat URL berubah.
 */
export default function SearchBar({
  placeholder = "Cari wisata, kuliner, penginapan...",
  defaultValue = "",
  allowEmpty = false,
  hiddenFields = [],
  className,
}: {
  placeholder?: string;
  defaultValue?: string;
  allowEmpty?: boolean;
  /** Pasangan [nama, nilai] yang ikut dikirim (mis. ["kategori", "kuliner"]) */
  hiddenFields?: [string, string][];
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [value, setValue] = useState(defaultValue);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const trimmed = value.trim();
    if (!trimmed && !allowEmpty) {
      event.preventDefault();
      inputRef.current?.focus();
      return;
    }
    // Kirim versi yang sudah dirapikan; kueri kosong tidak ditulis ke URL
    if (inputRef.current) {
      inputRef.current.value = trimmed;
      inputRef.current.disabled = !trimmed;
      // Aktifkan lagi setelah data form dibaca (navigasi klien tidak me-reload halaman)
      queueMicrotask(() => inputRef.current && (inputRef.current.disabled = false));
    }
  }

  return (
    <Form
      action={PUBLIC_ROUTES.explore}
      onSubmit={handleSubmit}
      role="search"
      aria-label="Cari destinasi"
      className={cn(
        "group flex w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white p-1.5 pl-4 sm:pl-5",
        "shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_-8px_rgba(15,23,42,0.12)] transition-shadow",
        "hover:shadow-[0_1px_2px_rgba(15,23,42,0.08),0_12px_32px_-10px_rgba(15,23,42,0.18)]",
        "focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/15",
        className
      )}
    >
      {hiddenFields.map(([name, fieldValue], i) => (
        <input key={`${name}-${fieldValue}-${i}`} type="hidden" name={name} value={fieldValue} />
      ))}
      <PublicIcon name="search" className="h-5 w-5 shrink-0 text-muted transition-colors group-focus-within:text-primary" />
      <label htmlFor={inputId} className="sr-only">
        Kata kunci pencarian
      </label>
      <input
        ref={inputRef}
        id={inputId}
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-slate-400 focus:outline-none sm:text-base"
      />
      <button
        type="submit"
        className={cn(
          "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white sm:px-6",
          "shadow-sm transition-colors hover:bg-primary-hover active:bg-primary-strong",
          "focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
        )}
      >
        Cari
      </button>
    </Form>
  );
}
