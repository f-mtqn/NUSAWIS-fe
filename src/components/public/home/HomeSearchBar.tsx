"use client";

import Form from "next/form";
import { useRef, useState, type FormEvent } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import { cn } from "@/utils/cn";

/**
 * Pencarian pill bergaya "mengambang". Memakai <Form action="/jelajahi"> (GET),
 * jadi tetap berfungsi tanpa JavaScript: hasilnya /jelajahi?q=...
 * Kueri kosong/spasi saja tidak dikirim; fokus dikembalikan ke input.
 */
export default function HomeSearchBar({
  placeholder = "Cari wisata, kuliner, penginapan...",
  defaultValue = "",
  className,
}: {
  placeholder?: string;
  defaultValue?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const trimmed = value.trim();
    if (!trimmed) {
      event.preventDefault();
      inputRef.current?.focus();
      return;
    }
    // Kirim versi yang sudah dirapikan
    if (inputRef.current) inputRef.current.value = trimmed;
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
      <PublicIcon name="search" className="h-5 w-5 shrink-0 text-muted transition-colors group-focus-within:text-primary" />
      <label htmlFor="home-search" className="sr-only">
        Kata kunci pencarian
      </label>
      <input
        ref={inputRef}
        id="home-search"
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
