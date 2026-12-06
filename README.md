# Ternakin — Aplikasi Web Cloud (CAK3EAB3)

Proyek pengembangan aplikasi web manajemen inventaris peternakan berbasis arsitektur cloud (**IaaS, PaaS, SaaS & Twelve-Factor App**) untuk mata kuliah **Komputasi Awan dan Terdistribusi** (Universitas Telkom Purwokerto).

## Anggota Kelompok (Kelompok nyong — IF-12-01)
- **Daffa Tsaqifna Fauztany** (`103112400032`) — Back-End HTTP/JSON, Twelve-Factor Back-End & Arsitektur Three-Tier
- **Ariel Ahnaf Kusuma** (`103112400050`) — Analisis Arsitektur Cloud, SaaS & Twelve-Factor
- **Keishin Naufa Alfaridzhi** (`103112400061`) — UI/UX Wireframe, Front-End React/Vite & Twelve-Factor Front-End
- **Dimas Ramadhani** (`103112400065`) — Cloud Infrastructure (AWS EC2), DevOps, Manajemen GitHub & Twelve-Factor

## Implementasi Twelve-Factor App Methodologies (Tugas 13 — Final)

| Prinsip Twelve-Factor | Implementasi Back-End (`backend/`) | Implementasi Front-End (`frontend/`) |
| :--- | :--- | :--- |
| **I. Codebase** | Satu repositori Git (`dimasrmd/ternakin-cloud-app`) dengan pemisahan branch `main` (production) & `dev` (development), serta `.gitignore` ketat agar rahasia (`.env`, `*.pem`) dan artefak lokal tidak ikut ter-commit. | Berada dalam repositori Git yang sama dengan konfigurasi SPA deployment (`vercel.json`) untuk multi-deploy (lokal, preview branch `dev`, dan production Vercel). |
| **II. Dependencies** | Deklarasi & isolasi dependensi eksplisit melalui `backend/environment.yml` (Conda), `backend/requirements.txt` (`pip` + `venv`), dan `backend/pyproject.toml` (`python-dotenv==1.2.2`). | Deklarasi & penguncian versi eksplisit melalui `frontend/package.json` (termasuk batasan `engines` Node/npm) dan lockfile deterministik `frontend/package-lock.json`. |
| **III. Config** | Seluruh konfigurasi (`APP_ENV`, `HOST`, `PORT`, `CORS_ALLOWED_ORIGINS`, `PASSWORD_SALT`, akun demo, `LOG_LEVEL`) dimuat dari environment melalui `backend/config.py` + `python-dotenv`, dengan template `backend/.env.example`. | Seluruh konfigurasi (`VITE_APP_ENV`, `VITE_API_BASE_URL`, `VITE_API_TIMEOUT_MS`, `VITE_DEV_PORT`, `VITE_ENABLE_STANDALONE_FALLBACK`, storage keys) terpusat di `frontend/src/lib/config.ts` & `src/vite-env.d.ts`, dengan `frontend/.env.example`, `.env.development`, dan `.env.production`. |

## Struktur Direktori
```text
ternakin-cloud-app/
├── .gitignore                   # Proteksi rahasia (.env, *.pem), node_modules, venv, dist
├── README.md
├── backend/
│   ├── .env.example             # Template konfigurasi environment Back-End
│   ├── config.py                # Modul Twelve-Factor Config loader (python-dotenv + os.environ)
│   ├── environment.yml          # Deklarasi & isolasi environment Conda (Python 3.12 + pip deps)
│   ├── pyproject.toml           # Metadata paket Python (PEP 621)
│   ├── requirements.txt         # Daftar dependensi eksplisit untuk pip/venv
│   └── server.py                # Back-End HTTP/JSON REST API (ThreadingHTTPServer + stdout logs)
└── frontend/
    ├── .env.example             # Template konfigurasi environment Front-End
    ├── .env.development         # Default konfigurasi non-rahasia mode development
    ├── .env.production          # Default konfigurasi non-rahasia mode production (Vercel)
    ├── package.json             # Dependensi eksplisit React 19 + TypeScript + Vite 6 + Tailwind v4
    ├── package-lock.json        # Lockfile deterministik untuk isolasi versi
    ├── vercel.json              # SPA fallback rewrite untuk deployment Vercel (PaaS)
    ├── vite.config.ts           # Konfigurasi Vite berbasis loadEnv (VITE_DEV_PORT)
    └── src/
        ├── vite-env.d.ts        # Definisi tipe TypeScript ImportMetaEnv (VITE_*)
        ├── assets/members/      # Foto profil anggota (daffa, ariel, keishin, dimas)
        ├── lib/
        │   ├── config.ts        # Modul Twelve-Factor Config terpusat Front-End
        │   ├── api.ts           # HTTP fetch client + timeout + standalone fallback
        │   └── auth.tsx         # Context autentikasi sesi berbasis appConfig
        ├── components/          # AppShell, InventoryToolbar, TablePagination
        └── pages/               # Login, Signup, TeamProfile (/team), Dashboard, Storage, Incoming, Ternak, Pakan, Kandang, Reports, Staff, Suppliers
```

## Cara Menjalankan Aplikasi

### 1. Menyiapkan & Menjalankan Back-End (Python — Port default `8000`)

**Opsi A — Menggunakan Conda (`environment.yml`):**
```bash
conda env create --file backend/environment.yml
conda activate ternakin-backend
```

**Opsi B — Menggunakan `venv` + `pip` (`requirements.txt`):**
```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# Linux / macOS:      source .venv/bin/activate
pip install -r backend/requirements.txt
```

**Konfigurasi Environment & Jalankan Server:**
```bash
cp backend/.env.example backend/.env
python backend/server.py
```
Server API akan berjalan sesuai konfigurasi `HOST` dan `PORT` di `backend/.env` (default `http://localhost:8000`) serta menulis log ke `stdout`.

### 2. Menyiapkan & Menjalankan Front-End (React + TypeScript + Vite — Port default `5173`)
```bash
cd frontend
npm ci
# Opsional: salin .env.example ke .env.local untuk override lokal
cp .env.example .env.local
npm run dev
```
Buka `http://localhost:5173` (halaman Profil Anggota tersedia di `/team`).
- **Akun Demo Default (berasal dari environment config):** `hello@gmail.com` / `password123` (atau daftar akun baru melalui **Sign up**).

### 3. Deploy Front-End ke Vercel (PaaS)
- Import repository ini di [Vercel Dashboard](https://vercel.com/new) dengan **Root Directory:** `frontend`, **Framework Preset:** `Vite`, **Build Command:** `npm run build`, **Output Directory:** `dist`.
- Atur variabel `VITE_API_BASE_URL` pada menu **Project Settings → Environment Variables** di Vercel apabila ingin menghubungkan Front-End dengan instance Back-End cloud.

## Daftar Endpoint HTTP API (`backend/server.py`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status layanan, versi, environment aktif, metadata Twelve-Factor & daftar endpoint |
| `POST` | `/api/auth/register` & `/api/auth/login` | Pendaftaran akun baru & login (token sesi + hash password berbasis `PASSWORD_SALT`) |
| `GET` / `POST` | `/api/auth/me` & `/api/auth/logout` | Cek sesi aktif & logout |
| `GET` | `/api/dashboard` | Ringkasan metrik inventaris peternakan |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/ternak`, `/api/pakan`, `/api/kandang` | CRUD inventaris utama |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/storage`, `/api/staff`, `/api/suppliers` | CRUD gudang, staf, dan pemasok |
| `GET` / `PUT` / `POST` | `/api/incoming`, `/api/incoming/tags/{id}`, `/api/incoming/receive` | Alur 2-tahap penerimaan barang masuk ke inventaris |
| `GET` | `/api/reports` & `/api/notifications` | Agregasi laporan inventaris, notifikasi stok, dan jadwal kalender |
