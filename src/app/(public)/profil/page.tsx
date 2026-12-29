"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import Container from "@/components/layouts/Container";
import { Button } from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { getPublicCategories } from "@/services/public";
import { NAME_MAX_LENGTH, PASSWORD_HINT, PASSWORD_MAX_LENGTH } from "@/lib/account";
import { BUSINESS_LIMITS, validateBusinessProfileInput } from "@/lib/pengusaha";
import { ApiError } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import {
  changePassword,
  getMyBusiness,
  submitBusiness,
  updateMe,
} from "@/services/auth";
import type { BusinessSubmissionOut, UserOut } from "@/types/auth";
import type { BusinessProfileErrors, BusinessProfileInput } from "@/types/pengusaha";

const EMPTY_BUSINESS: BusinessProfileInput = { name: "", categoryId: "", address: "", contact: "", description: "" };


/** Belum masuk → /login. Isi halaman baru dipasang setelah data akun ada. */
export default function ProfilePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?redirect=/profil");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <Container className="py-12">
        <p className="text-sm text-muted">Memuat profil...</p>
      </Container>
    );
  }
  return <ProfileContent key={user.id} user={user} />;
}

function ProfileContent({ user }: { user: UserOut }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const isWisatawan = user.role === "USER";

  const [name, setName] = useState(user.name);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const [business, setBusiness] = useState<BusinessSubmissionOut | null>(null);
  const [businessState, setBusinessState] = useState<"loading" | "ready" | "error">("loading");
  const [showReapplyForm, setShowReapplyForm] = useState(false);

  const [biz, setBiz] = useState<BusinessProfileInput>(EMPTY_BUSINESS);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [bizFieldErrors, setBizFieldErrors] = useState<BusinessProfileErrors>({});
  const [bizErr, setBizErr] = useState<string | null>(null);
  const [savingBiz, setSavingBiz] = useState(false);

  // Hanya Wisatawan yang bisa mengajukan usaha (SDD 9.1)
  useEffect(() => {
    if (!isWisatawan) return;
    void getMyBusiness()
      .then((res) => {
        setBusiness(res);
        setBusinessState("ready");
      })
      .catch(() => setBusinessState("error"));
    void getPublicCategories()
      .then((items) => setCategories(items.map((c) => ({ id: c.apiId, name: c.name }))))
      .catch(() => setCategories([]));
  }, [isWisatawan]);

  const changeBiz = (patch: Partial<BusinessProfileInput>) => {
    setBiz((current) => ({ ...current, ...patch }));
    setBizFieldErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(patch).map((key) => [key, undefined])),
    }));
  };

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
    const errors = validateBusinessProfileInput(biz);
    setBizFieldErrors(errors);
    setBizErr(null);
    if (Object.keys(errors).length > 0) return;

    setSavingBiz(true);
    try {
      const created = await submitBusiness({
        name: biz.name.trim(),
        category_id: Number(biz.categoryId),
        description: biz.description.trim() || undefined,
        address: biz.address.trim() || undefined,
        contact: biz.contact.trim() || undefined,
      });
      setBusiness(created);
      setBiz(EMPTY_BUSINESS);
      setShowReapplyForm(false);
    } catch (err) {
      setBizErr(apiErrorMessage(err, "Gagal mengajukan usaha. Periksa koneksi lalu coba lagi."));
    } finally {
      setSavingBiz(false);
    }
  }

  const canShowBusinessForm =
    businessState === "ready" &&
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
              maxLength={NAME_MAX_LENGTH}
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
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <TextField
              label="Kata Sandi Baru"
              name="new_password"
              type="password"
              required
              autoComplete="new-password"
              maxLength={PASSWORD_MAX_LENGTH}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <p className="text-xs text-muted">{PASSWORD_HINT}</p>
            {pwErr && <p className="text-sm text-red-600">{pwErr}</p>}
            <Button type="submit" variant="outline" disabled={savingPw}>
              {savingPw ? "Memproses..." : "Ganti Kata Sandi"}
            </Button>
          </form>
        </section>

        {/* Pengajuan Usaha (Khusus Role USER sesuai SDD 9.1) */}
        {isWisatawan && businessState !== "loading" && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-ink">Usaha Saya</h2>

            {businessState === "error" && (
              <p className="mt-4 text-sm text-red-600">Status usaha gagal dimuat. Muat ulang halaman untuk mencoba lagi.</p>
            )}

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
                  maxLength={BUSINESS_LIMITS.name}
                  value={biz.name}
                  onChange={(e) => changeBiz({ name: e.target.value })}
                />
                <FieldError message={bizFieldErrors.name} />
                <div>
                  <label htmlFor="biz-category" className="mb-2 block text-sm font-medium">
                    Kategori
                  </label>
                  <select
                    id="biz-category"
                    value={biz.categoryId}
                    onChange={(e) => changeBiz({ categoryId: e.target.value })}
                    className="h-[52px] w-full rounded-lg border border-line bg-white px-3 text-[15px]"
                  >
                    <option value="" disabled>
                      {categories.length > 0 ? "Pilih kategori" : "Kategori belum dimuat"}
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <FieldError message={bizFieldErrors.categoryId} />
                </div>
                <TextField
                  label="Alamat"
                  name="biz_address"
                  placeholder="Jl. Pantai No. 5"
                  maxLength={BUSINESS_LIMITS.address}
                  value={biz.address}
                  onChange={(e) => changeBiz({ address: e.target.value })}
                />
                <FieldError message={bizFieldErrors.address} />
                <TextField
                  label="Kontak / Telepon"
                  name="biz_contact"
                  placeholder="0812-3456-7890"
                  type="tel"
                  maxLength={BUSINESS_LIMITS.contact}
                  value={biz.contact}
                  onChange={(e) => changeBiz({ contact: e.target.value })}
                />
                <FieldError message={bizFieldErrors.contact} />
                <div>
                  <label htmlFor="biz-desc" className="mb-2 block text-sm font-medium">
                    Deskripsi
                  </label>
                  <textarea
                    id="biz-desc"
                    rows={3}
                    maxLength={BUSINESS_LIMITS.description}
                    value={biz.description}
                    onChange={(e) => changeBiz({ description: e.target.value })}
                    placeholder="Ceritakan singkat tentang usaha Anda"
                    className="w-full rounded-lg border border-line bg-white p-3 text-[15px]"
                  />
                  <FieldError message={bizFieldErrors.description} />
                </div>
                {bizErr && <p className="text-sm text-red-600">{bizErr}</p>}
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

function FieldError({ message }: { message?: string }) {
  return message ? <p className="!mt-1.5 text-xs text-red-600">{message}</p> : null;
}
