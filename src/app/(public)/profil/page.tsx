"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import Container from "@/components/layouts/Container";
import { Button } from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { getPublicCategories } from "@/services/public";
import { ApiError } from "@/services/api";
import {
  changePassword,
  getMyBusiness,
  submitBusiness,
  updateMe,
} from "@/services/auth";
import type { BusinessSubmissionOut } from "@/types/auth";


export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, setUser } = useAuth();

  const [name, setName] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const [business, setBusiness] = useState<BusinessSubmissionOut | null>(null);
  const [businessLoaded, setBusinessLoaded] = useState(false);
  const [showReapplyForm, setShowReapplyForm] = useState(false);

  const [bizName, setBizName] = useState("");
  const [bizCategoryId, setBizCategoryId] = useState<number | null>(null);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);

  // Kategori diambil dari backend (belum ada endpoint khusus; dikumpulkan dari data destinasi).
  useEffect(() => {
    void getPublicCategories()
      .then((items) => {
        const list = items.map((c) => ({ id: c.apiId, name: c.name }));
        setCategories(list);
        setBizCategoryId((current) => current ?? list[0]?.id ?? null);
      })
      .catch(() => setCategories([]));
  }, []);
  const [bizDesc, setBizDesc] = useState("");
  const [bizAddress, setBizAddress] = useState("");
  const [bizContact, setBizContact] = useState("");
  const [bizErr, setBizErr] = useState<string | null>(null);
  const [bizMsg, setBizMsg] = useState<string | null>(null);
  const [savingBiz, setSavingBiz] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?redirect=/profil");
      return;
    }
    if (user) {
      setName(user.name);
      if (user.role === "USER") {
        void getMyBusiness()
          .then((res) => setBusiness(res))
          .catch(() => setBusiness(null))
          .finally(() => setBusinessLoaded(true));
      } else {
        setBusinessLoaded(true);
      }
    }
  }, [loading, user, router]);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setProfileErr(null);
    try {
      const updated = await updateMe({ name });
      setUser(updated);
      setProfileMsg("Nama profil berhasil diperbarui.");
    } catch (err) {
      setProfileErr(err instanceof ApiError ? err.message : "Gagal memperbarui profil.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingPw(true);
    setPwMsg(null);
    setPwErr(null);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setUser(null);
      router.push("/login");
    } catch (err) {
      setPwErr(err instanceof ApiError ? err.message : "Gagal mengganti kata sandi.");
    } finally {
      setSavingPw(false);
    }
  }

  async function handleBusinessSubmit(e: FormEvent) {
    e.preventDefault();
    if (bizCategoryId === null) {
      setBizErr("Kategori belum dimuat dari server. Coba muat ulang halaman.");
      return;
    }
    setSavingBiz(true);
    setBizErr(null);
    setBizMsg(null);
    try {
      const created = await submitBusiness({
        name: bizName,
        category_id: bizCategoryId,
        description: bizDesc || undefined,
        address: bizAddress || undefined,
        contact: bizContact || undefined,
      });
      setBusiness(created);
      setShowReapplyForm(false);
      setBizMsg("Pengajuan usaha berhasil dikirim.");
    } catch (err) {
      setBizErr(err instanceof ApiError ? err.message : "Gagal mengajukan usaha.");
    } finally {
      setSavingBiz(false);
    }
  }

  if (loading || !user) {
    return (
      <Container className="py-12">
        <p className="text-sm text-muted">Memuat profil...</p>
      </Container>
    );
  }

  const canShowBusinessForm =
    user.role === "USER" &&
    businessLoaded &&
    (!business || (business.status === "REJECTED" && showReapplyForm));

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-2xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-ink">Profil Saya</h1>
          <p className="mt-1 text-sm text-muted">
            {user.email} · Peran: <span className="font-semibold text-ink">{user.role}</span>
          </p>
        </div>

        {/* Form Ubah Nama */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Informasi Akun</h2>
          <form onSubmit={(e) => void handleProfileSubmit(e)} className="mt-4 space-y-4">
            <TextField
              label="Nama Lengkap"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {profileErr && <p className="text-sm text-red-600">{profileErr}</p>}
            {profileMsg && <p className="text-sm text-emerald-700">{profileMsg}</p>}
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Menyimpan..." : "Simpan Nama"}
            </Button>
          </form>
        </section>

        {/* Form Ganti Kata Sandi */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Ganti Kata Sandi</h2>
          <p className="mt-1 text-xs text-muted">
            Setelah kata sandi diganti, semua sesi di perangkat lain akan berakhir dan Anda diminta masuk ulang.
          </p>
          <form onSubmit={(e) => void handlePasswordSubmit(e)} className="mt-4 space-y-4">
            <TextField
              label="Kata Sandi Saat Ini"
              name="current_password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <TextField
              label="Kata Sandi Baru"
              name="new_password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {pwErr && <p className="text-sm text-red-600">{pwErr}</p>}
            {pwMsg && <p className="text-sm text-emerald-700">{pwMsg}</p>}
            <Button type="submit" variant="outline" disabled={savingPw}>
              {savingPw ? "Memproses..." : "Ganti Kata Sandi"}
            </Button>
          </form>
        </section>

        {/* Pengajuan Usaha (Khusus Role USER sesuai SDD 9.1) */}
        {user.role === "USER" && businessLoaded && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-ink">Usaha Saya</h2>

            {business && business.status === "PENDING" && (
              <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Sedang diverifikasi Pengelola</p>
                <p className="mt-1">
                  Pengajuan untuk <strong>{business.name}</strong> ({business.category.name}) sedang ditinjau.
                </p>
              </div>
            )}

            {business && business.status === "APPROVED" && (
              <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">Usaha Disetujui</p>
                <p className="mt-1">
                  Usaha <strong>{business.name}</strong> telah aktif.
                </p>
                <Link
                  href="/usaha-saya"
                  className="mt-3 inline-block font-semibold text-primary hover:underline"
                >
                  Buka Dashboard Usaha →
                </Link>
              </div>
            )}

            {business && business.status === "REJECTED" && !showReapplyForm && (
              <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-900">
                <p className="font-semibold">Pengajuan Ditolak</p>
                {business.reject_reason && (
                  <p className="mt-1">Alasan: {business.reject_reason}</p>
                )}
                <Button
                  type="button"
                  size="sm"
                  className="mt-3"
                  onClick={() => setShowReapplyForm(true)}
                >
                  Ajukan Lagi
                </Button>
              </div>
            )}

            {canShowBusinessForm && (
              <form onSubmit={(e) => void handleBusinessSubmit(e)} className="mt-4 space-y-4">
                <TextField
                  label="Nama Usaha"
                  name="biz_name"
                  placeholder="Contoh: Warung Makan Bu Sri"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                />
                <div>
                  <label htmlFor="biz-category" className="mb-2 block text-sm font-medium">
                    Kategori
                  </label>
                  <select
                    id="biz-category"
                    value={bizCategoryId ?? ""}
                    onChange={(e) => setBizCategoryId(Number(e.target.value))}
                    className="h-[52px] w-full rounded-lg border border-line bg-white px-3 text-[15px]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <TextField
                  label="Alamat"
                  name="biz_address"
                  placeholder="Jl. Pantai No. 5"
                  value={bizAddress}
                  onChange={(e) => setBizAddress(e.target.value)}
                />
                <TextField
                  label="Kontak / Telepon"
                  name="biz_contact"
                  placeholder="0812-3456-7890"
                  value={bizContact}
                  onChange={(e) => setBizContact(e.target.value)}
                />
                <div>
                  <label htmlFor="biz-desc" className="mb-2 block text-sm font-medium">
                    Deskripsi
                  </label>
                  <textarea
                    id="biz-desc"
                    rows={3}
                    value={bizDesc}
                    onChange={(e) => setBizDesc(e.target.value)}
                    placeholder="Ceritakan singkat tentang usaha Anda"
                    className="w-full rounded-lg border border-line bg-white p-3 text-[15px]"
                  />
                </div>
                {bizErr && <p className="text-sm text-red-600">{bizErr}</p>}
                {bizMsg && <p className="text-sm text-emerald-700">{bizMsg}</p>}
                <Button type="submit" disabled={savingBiz}>
                  {savingBiz ? "Mengirim..." : "Ajukan Usaha"}
                </Button>
              </form>
            )}
          </section>
        )}
      </div>
    </Container>
  );
}
