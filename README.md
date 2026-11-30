# Akuila — Studio Hadiah & Undangan Digital Interaktif

**Akuila** adalah platform web komersial untuk membuat hadiah dan kartu ucapan digital personal lengkap dengan animasi pembuka interaktif, foto kenangan, musik latar persisten, tautan URL kustom (`/s/<slug>`), serta kartu QR Code bentuk kustom beresolusi tinggi (600×600 PNG) yang siap cetak.

---

## Alur Bisnis Utama

1. **Pilih Template Sesuai Kelas** (`/catalog`) — Tersedia filter kelas (`Basic`, `Premium`, `Exclusive`) dan kategori, lengkap dengan *live animated preview* dan pengganti palet warna.
2. **Edit & Personalisasi** (`/customize/[templateId]`) — Ubah teks, warna, font per kolom, unggah foto (otomatis dikompresi di browser), unggah musik latar, pilih bentuk QR Code, dan reservasi slug unik.
3. **Pratinjau Langsung** (`/preview/[siteId]`) — Cek tampilan ponsel & desktop secara real-time (tautan publik tetap terkunci sebelum pembayaran).
4. **Pembayaran Sekali Bayar** (`/payment/[siteId]`) — Mendukung Mode Sandbox bawaan maupun integrasi penuh **Midtrans Snap** (QRIS, Virtual Account, E-Wallet) dengan verifikasi server-side dan webhook SHA-512.
5. **Aktif & Siap Bagikan** (`/success/[siteId]` & `/dashboard`) — Tautan publik aktif, QR Code siap unduh & cetak, tombol bagikan ke WhatsApp, riwayat invoice di `/profile`, serta bebas edit konten ulang dari Dasbor.

---

## Teknologi

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Database, Auth & Storage:** Supabase (PostgreSQL + RLS, Auth Email/OAuth, Storage `site-media`)
- **Pembayaran:** Midtrans Snap + Core Status API + SHA-512 Webhook (dengan fallback Sandbox bawaan)
- **QR Code:** `qr-code-styling` + Canvas HD Export (600×600 PNG, 6 bentuk kustom)
- **Sistem Desain:** Terdokumentasi di [`DESIGN.md`](./DESIGN.md) (*Newsreader* + *Gilroy*, tema Terang & Gelap)

---

## 1. Setup Pengembangan Lokal

```bash
cd akuila-app
npm install
cp .env.local.example .env.local
```

Isi minimal dua kunci Supabase di `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-public-key>"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Jalankan server pengembangan:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

---

## 2. Setup Database & Keamanan Supabase

1. Buka **Supabase Dashboard → SQL Editor → New Query**.
2. Salin seluruh isi [`supabase_schema.sql`](./supabase_schema.sql) lalu klik **Run**.
   - Membuat tabel `users`, `sites`, `payments`, dan bucket publik `site-media`.
   - Mengaktifkan Row Level Security (RLS) berbasis pemilik akun (`auth.uid()`).
3. Buka **Authentication → URL Configuration** lalu tambahkan **Redirect URLs**:
   - `http://localhost:3000/auth/reset-password`
   - `https://<domain-produksi-anda>/auth/reset-password`

---

## 3. Aktivasi Pembayaran Midtrans (Sandbox → Production)

Secara default (jika `MIDTRANS_SERVER_KEY` kosong), aplikasi berjalan di **Mode Sandbox Bawaan** sehingga aman digunakan untuk demo/presentasi.

Untuk mengaktifkan pembayaran nyata melalui **Midtrans**:

1. Daftar akun di [dashboard.midtrans.com](https://dashboard.midtrans.com).
   - **Sandbox (Testing):** Langsung aktif gratis tanpa syarat dokumen legal.
   - **Production (Uang Sungguhan):** Lengkapi verifikasi KTP/rekening pencairan atau dokumen usaha.
2. Tambahkan variabel berikut di `.env.local` (atau Vercel Environment Variables):
   ```env
   MIDTRANS_SERVER_KEY="SB-Mid-server-..."          # ganti ke Mid-server-... untuk Production
   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="SB-Mid-client-..." # ganti ke Mid-client-... untuk Production
   MIDTRANS_IS_PRODUCTION="false"                   # ubah ke "true" saat Production
   SUPABASE_SERVICE_ROLE_KEY="<service-role-key>"   # dari Supabase -> Settings -> API
   NEXT_PUBLIC_APP_URL="https://<domain-anda>"
   ```
3. Di **Midtrans Dashboard → Settings → Configuration**, atur:
   - **Payment Notification URL:** `https://<domain-anda>/api/payments/webhook`
   - **Finish Redirect URL:** `https://<domain-anda>/dashboard`

### Arsitektur Endpoint Pembayaran

| Endpoint | Fungsi |
| :--- | :--- |
| `POST /api/payments/create` | Validasi harga kanonik server-side, membuat nomor invoice `INV-AKL-...`, dan membuka sesi Midtrans Snap (`callbacks.finish` ke `/success/[siteId]`). |
| `GET /api/payments/status` | Memeriksa status transaksi langsung ke Midtrans Core API dan mempublikasikan situs otomatis jika sudah *settlement*. |
| `POST /api/payments/webhook` | Menerima notifikasi Midtrans, memverifikasi signature SHA-512, lalu memperbarui tabel `payments` & `sites` di Supabase. |

---

## 4. Deploy Produksi ke Vercel

1. Push repository ke GitHub (`main`).
2. Impor repository di [vercel.com](https://vercel.com) dan atur **Root Directory** ke `akuila-app`.
3. Masukkan seluruh variabel dari `.env.local.example` pada **Project Settings → Environment Variables** (pastikan `NEXT_PUBLIC_APP_URL` berisi URL domain publik Vercel/custom domain Anda).
4. Klik **Deploy**.

---

## Perintah Penting

```bash
npm run dev    # Menjalankan server lokal (http://localhost:3000)
npm run build  # Build produksi Next.js & pemeriksaan TypeScript
npm run start  # Menjalankan hasil build produksi
npm run lint   # Pemeriksaan ESLint
```
