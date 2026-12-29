# NUSAWIS-fe

Frontend **NUSAWIS** — Platform Eksplorasi Wisata Nusantara.
Dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, dan **Tailwind CSS v4**.

---

## 🛠️ Teknologi Utama

- **Framework:** Next.js `16.4.3` (App Router, Cache Components, `rewrites` proxy API)
- **UI & Styling:** React `19.3`, Tailwind CSS `v4`, `clsx`, `tailwind-merge`
- **Bahasa:** TypeScript `5`
- **Linting:** ESLint `9` (`eslint-config-next`)

---

## 📁 Struktur Direktori

```text
nusawis-fe/
├── public/                     # Aset statis (gambar, ikon, svg)
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout (font DM Sans & AuthProvider)
│   │   ├── globals.css         # Styling global & design tokens Tailwind
│   │   ├── (public)/           # Area publik & Wisatawan (Navbar + Footer)
│   │   │   ├── page.tsx        # Beranda (/)
│   │   │   ├── jelajahi/       # Pencarian & filter destinasi (/jelajahi)
│   │   │   ├── destinasi/[slug]/ # Detail destinasi, rating & favorit
│   │   │   ├── rekomendasi/    # Rekomendasi umum & personal
│   │   │   ├── itinerary/      # Daftar, builder & itinerary cerdas
│   │   │   ├── profil/         # Profil akun, ganti password & pengajuan usaha
│   │   │   ├── login/          # Halaman masuk khusus Wisatawan (/login)
│   │   │   └── register/       # Halaman daftar khusus Wisatawan (/register)
│   │   ├── admin/              # Area Admin Pemerintah
│   │   │   ├── masuk/          # Halaman masuk privat Admin (/admin/masuk)
│   │   │   └── (panel)/        # Dashboard & manajemen admin (terproteksi)
│   │   ├── pengelola/          # Area Pengelola Wisata
│   │   │   ├── masuk/          # Halaman masuk privat Pengelola (/pengelola/masuk)
│   │   │   └── (panel)/        # Dashboard & manajemen pengelola (terproteksi)
│   │   └── usaha-saya/         # Dashboard Pelaku Usaha (USER yang sudah disetujui)
│   │
│   ├── components/
│   │   ├── ui/                 # Komponen primitif (Button, Card, Dialog, Select, dll.)
│   │   ├── layouts/            # Navbar, Footer, Container, Logo
│   │   ├── shell/              # WorkspaceShell bersama untuk area panel
│   │   ├── auth/               # AuthProvider, LoginCard, RegisterCard, WorkspaceLoginCard
│   │   ├── public/             # Komponen Beranda, Jelajahi, Detail, Rekomendasi, Itinerary
│   │   ├── admin/              # Komponen panel Admin
│   │   ├── pengelola/          # Komponen panel Pengelola
│   │   └── pengusaha/          # Komponen Dashboard Usaha
│   │
│   ├── services/               # Service layer pemanggilan API backend (/api/v1)
│   │   ├── api.ts              # Base fetcher (cookie httpOnly, query params, ApiError)
│   │   ├── auth/               # Auth, profil, pengajuan usaha & sesi workspace
│   │   ├── public/             # Destinasi, rating, favorit, rekomendasi & itinerary
│   │   ├── admin/              # Endpoint area Admin
│   │   ├── pengelola/          # Endpoint area Pengelola
│   │   └── pengusaha/          # Endpoint area Usaha Saya
│   │
│   ├── lib/                    # Helper domain, validasi rute & navigasi tiap role
│   ├── types/                  # Definisi interface & tipe data TypeScript
│   ├── mocks/auth/             # Akun demo fallback untuk mode mock sesi workspace
│   ├── constants/              # Konfigurasi & konstanta statis
│   ├── hooks/                  # Custom React hooks
│   ├── utils/                  # Utilitas umum (cn, format, pagination)
│   └── proxy.ts                # Pengecekan cepat keberadaan cookie sesi /admin & /pengelola
│
├── next.config.ts              # Konfigurasi Next.js & rewrite /api/v1 -> backend
├── package.json
└── tsconfig.json               # Konfigurasi TypeScript (alias @/* -> src/*)
```

---

## 🔐 Pemisahan Akses & Rute Utama

| Area | Rute Masuk | Rute Utama | Keterangan |
| :--- | :--- | :--- | :--- |
| **Publik & Wisatawan (`USER`)** | `/login`, `/register` | `/`, `/jelajahi`, `/destinasi/[slug]`, `/rekomendasi`, `/rekomendasi/personal`, `/itinerary`, `/itinerary/[id]`, `/profil` | Termasuk Pelaku Usaha (status pengajuan dicek lewat `/profil`) |
| **Usaha Saya (`USER` disetujui)** | `/login` | `/usaha-saya`, `/usaha-saya/produk`, `/usaha-saya/galeri`, `/usaha-saya/profil`, `/usaha-saya/akun` | Muncul setelah pengajuan usaha berstatus `APPROVED` |
| **Pengelola Wisata (`PENGELOLA`)** | `/pengelola/masuk` | `/pengelola`, `/pengelola/input-pengunjung`, `/pengelola/update-info`, `/pengelola/statistik`, `/pengelola/verifikasi-usaha`, `/pengelola/profil` | Sesi & peran divalidasi ke `GET /users/me` |
| **Admin Pemerintah (`ADMIN`)** | `/admin/masuk` | `/admin`, `/admin/destinasi`, `/admin/destinasi/baru`, `/admin/kategori`, `/admin/akun`, `/admin/verifikasi`, `/admin/riwayat`, `/admin/statistik` | Sesi & peran divalidasi ke `GET /users/me` |

---

## ⚙️ Konfigurasi Environment

Buat file `.env` (atau `.env.local`) di root proyek:

```env
# URL origin backend API tanpa trailing slash
NEXT_PUBLIC_API_URL=http://localhost:8000

# Opsional, bawaan mati. "true" = /admin/masuk & /pengelola/masuk memakai akun demo lokal
# (src/mocks/auth) tanpa validasi backend. Diabaikan di build production.
NEXT_PUBLIC_USE_MOCK=false
```

> **Catatan Koneksi Cookie:**
> - Request dari browser ke `/api/v1/:path*` diteruskan otomatis melalui Next.js `rewrites` di `next.config.ts` menuju `${NEXT_PUBLIC_API_URL}/api/v1/:path*` sehingga cookie `httpOnly` (`access_token`) berjalan di origin yang sama.
> - Request dari sisi server (SSR/Server Actions) memanggil `NEXT_PUBLIC_API_URL` secara langsung (default `http://localhost:8000` jika variabel kosong).
> - Login panel Admin/Pengelola berjalan di Server Action, lalu cookie `access_token` dari backend diteruskan ke browser. Cookie-nya sama dengan situs publik, jadi satu browser = satu akun: masuk ke panel menggantikan sesi Wisatawan.
> - Pastikan file `.env` / `.env.local` tidak di-commit (sudah masuk `.gitignore`).

---

## 🔌 Status Integrasi Backend

Semua service layer berada di `src/services/` dan langsung mengarah ke `/api/v1`:

- **Auth & Profil** (`auth/`): register, login, logout, `GET`/`PATCH /users/me`, ganti password, ajukan usaha.
- **Publik** (`public/`): pencarian & filter destinasi, detail, daftar ulasan & beri rating, favorit, rekomendasi, *itinerary cerdas*. Kategori, kecamatan, dan fasilitas diambil dari `/categories`, `/districts`, `/facilities`.
- **Admin** (`admin/`): destinasi & foto, akun & penugasan, data dasar & ambang keramaian, verifikasi usaha, riwayat, statistik (maks. 90 hari).
- **Pengelola** (`pengelola/`): ringkasan, input pengunjung, info & foto wisata, verifikasi usaha, statistik.
- **Usaha Saya** (`pengusaha/`): ringkasan, profil, produk, galeri foto.

Komponen bertanda `BELUM DIPASANG` di kodenya sudah punya tampilan, tetapi backend belum menyediakan datanya: distribusi rating per bintang, tren rating & kata kunci per destinasi, menautkan usaha ke destinasi oleh pemilik, dan mengubah urutan foto usaha.

---

## 🚀 Menjalankan & Memverifikasi Proyek

1. Install dependensi:

   ```bash
   npm install
   ```

2. Pastikan backend **NUSAWIS-be** (beserta PostgreSQL & Redis) berjalan sesuai `NEXT_PUBLIC_API_URL`, lalu jalankan development server:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000) di browser.

3. Perintah verifikasi & produksi:

   ```bash
   npx next typegen && npx tsc --noEmit   # Cek tipe TypeScript & route types
   npm run lint                           # Jalankan ESLint
   npm run build                          # Build produksi
   npm run start                          # Jalankan hasil build produksi
   ```
