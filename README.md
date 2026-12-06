# Ternakin — Aplikasi Web Cloud (CAK3EAB3)

Proyek pengembangan aplikasi web manajemen inventaris peternakan berbasis arsitektur cloud untuk mata kuliah **Komputasi Awan dan Terdistribusi** (Universitas Telkom Purwokerto).

## Anggota Kelompok (Kelompok nyong — IF-12-01)
- **Daffa Tsaqifna Fauztany** (`103112400032`) — Back-End HTTP/JSON & Arsitektur Three-Tier
- **Ariel Ahnaf Kusuma** (`103112400050`) — Analisis Arsitektur Cloud
- **Keishin Naufa Alfaridzhi** (`103112400061`) — UI/UX Wireframe & Front-End
- **Dimas Ramadhani** (`103112400065`) — Cloud Infrastructure (AWS EC2) & DevOps

## Struktur Direktori
```text
ternakin-cloud-app/
├── backend/
│   └── server.py        # Back-End HTTP/JSON REST API (Python http.server + Auth + CORS)
└── frontend/
    ├── src/
    │   ├── assets/members/ # Foto profil anggota (daffa, ariel, keishin, dimas)
    │   ├── lib/         # api.ts (HTTP fetch client + standalone fallback) & auth.tsx
    │   ├── components/  # AppShell (Sidebar, Calendar, Notif, Profile), InventoryToolbar, TablePagination
    │   └── pages/       # Login, Signup, TeamProfile (/team), Dashboard, Storage, Incoming, Ternak, Pakan, Kandang, Reports, Staff, Suppliers
    ├── package.json     # React 19 + TypeScript + Vite 6 + Tailwind CSS v4
    ├── vercel.json      # SPA fallback rewrite untuk deployment Vercel (Tugas 12)
    └── vite.config.ts
```

## Cara Menjalankan Aplikasi

### 1. Jalankan Back-End (HTTP API — Port `8000`)
```bash
python backend/server.py
```
Server API akan berjalan di `http://localhost:8000`.

### 2. Jalankan Front-End (React + Vite — Port `5173`)
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:5173` (halaman Profil Anggota tersedia di `/team` baik publik maupun setelah login).
- **Akun Demo Default:** `hello@gmail.com` / `password123` (atau buat akun baru melalui halaman **Sign up**).

### 3. Deploy Front-End ke Vercel (PaaS — Tugas 12)
- Import repository ini di [Vercel Dashboard](https://vercel.com/new) dengan **Root Directory:** `frontend`, **Framework Preset:** `Vite`, **Build Command:** `npm run build`, **Output Directory:** `dist`.
- Routing SPA otomatis ditangani oleh `frontend/vercel.json`.

## Daftar Endpoint HTTP API (`backend/server.py`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status layanan & daftar endpoint |
| `POST` | `/api/auth/register` & `/api/auth/login` | Pendaftaran akun baru & login (token sesi + hash password) |
| `GET` / `POST` | `/api/auth/me` & `/api/auth/logout` | Cek sesi aktif & logout |
| `GET` | `/api/dashboard` | Ringkasan metrik inventaris peternakan |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/ternak`, `/api/pakan`, `/api/kandang` | CRUD inventaris utama |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/storage`, `/api/staff`, `/api/suppliers` | CRUD gudang, staf, dan pemasok |
| `GET` / `PUT` / `POST` | `/api/incoming`, `/api/incoming/tags/{id}`, `/api/incoming/receive` | Alur 2-tahap penerimaan barang masuk ke inventaris |
| `GET` | `/api/reports` & `/api/notifications` | Agregasi laporan inventaris, notifikasi stok, dan jadwal kalender |
