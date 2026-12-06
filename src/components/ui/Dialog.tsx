"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

const VARIANTS = {
  /** Mobile: bottom sheet · ≥sm: kotak di tengah */
  modal:
    "m-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-2xl sm:m-auto sm:max-w-lg sm:rounded-2xl",
  /** Mobile: bottom sheet tinggi · ≥sm: panel di sisi kanan setinggi layar */
  drawer:
    "m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-2xl sm:ml-auto sm:mt-0 sm:h-dvh sm:max-h-dvh sm:max-w-md sm:rounded-none sm:rounded-l-2xl",
} as const;

/**
 * Dialog berbasis <dialog> native (showModal): fokus terkunci di dalam, Esc menutup,
 * konten di belakang menjadi inert. Dikontrol penuh lewat prop `open`.
 * Klik pada backdrop menutup dialog kecuali `dismissible` = false (mis. saat menyimpan).
 */
export function Dialog({
  open,
  onClose,
  labelledBy,
  describedBy,
  variant = "modal",
  dismissible = true,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  variant?: keyof typeof VARIANTS;
  dismissible?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  /** `open` terbaru, dibaca setelah penutupan paksa oleh browser */
  const openRef = useRef(open);
  /** Esc sudah ditangani di onCancel, tetapi browser tetap akan menutup dialog */
  const cancelHandledRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Kunci scroll halaman selama dialog terbuka
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        // Esc: tutup lewat state agar tetap terkontrol
        e.preventDefault();
        // Tanpa aktivasi pengguna, browser tidak mengizinkan pembatalan → close tetap terjadi
        if (!e.cancelable) cancelHandledRef.current = true;
        if (dismissible) onClose();
      }}
      onClose={() => {
        // Browser bisa menutup paksa (mis. Esc berulang); samakan state
        if (cancelHandledRef.current) cancelHandledRef.current = false;
        else if (open) onClose();
        // Bila induk tetap ingin dialog terbuka (mis. konfirmasi buang perubahan), buka lagi
        requestAnimationFrame(() => {
          const dialog = ref.current;
          if (dialog && openRef.current && !dialog.open) dialog.showModal();
        });
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "overflow-hidden bg-white p-0 text-ink shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[1px] open:flex open:flex-col",
        VARIANTS[variant],
        className
      )}
    >
      {open && children}
    </dialog>
  );
}
