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
│   └── server.py        # Back-End HTTP/JSON REST API (Python http.server + CORS)
└── frontend/
    ├── src/
    │   ├── lib/api.ts   # HTTP fetch() client untuk komunikasi Front-End ↔ Back-End
    │   ├── components/  # AppShell, InventoryToolbar, TablePagination, ApiStatusBadge
    │   └── pages/       # Login, Signup, Dashboard, Incoming, Ternak, Pakan, Kandang
    ├── package.json     # React 19 + TypeScript + Vite 6 + Tailwind CSS v4
    └── vite.config.ts
```

## Cara Menjalankan Aplikasi

### 1. Jalankan Back-End (HTTP API — Port `8000`)
Pastikan Python 3 sudah terpasang, lalu jalankan:
```bash
python backend/server.py
```
Server API akan berjalan di `http://localhost:8000`.

### 2. Jalankan Front-End (React + Vite — Port `5173`)
Buka terminal terpisah, lalu jalankan:
```bash
cd frontend
npm install
npm run dev
```
Buka aplikasi di browser pada `http://localhost:5173`. Secara default Front-End berkomunikasi melalui protokol **HTTP** ke `http://localhost:8000` (dapat diubah lewat environment variable `VITE_API_BASE_URL`).

## Daftar Endpoint HTTP API (`backend/server.py`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status layanan & daftar endpoint |
| `GET` | `/api/dashboard` | Ringkasan metrik inventaris peternakan |
| `GET` / `POST` | `/api/ternak` | Ambil daftar / tambah data ternak |
| `GET` / `PUT` / `DELETE` | `/api/ternak/{no}` | Ambil / ubah / hapus data ternak |
| `GET` / `POST` | `/api/pakan` | Ambil daftar / tambah data pakan |
| `GET` / `PUT` / `DELETE` | `/api/pakan/{no}` | Ambil / ubah / hapus data pakan |
| `GET` / `POST` | `/api/kandang` | Ambil daftar / tambah data kandang |
| `GET` / `PUT` / `DELETE` | `/api/kandang/{no}` | Ambil / ubah / hapus data kandang |
| `GET` | `/api/incoming` | Ambil data barang masuk & tag order |
| `PUT` | `/api/incoming/tags/{id}` | Perbarui jumlah tag pada item incoming |
