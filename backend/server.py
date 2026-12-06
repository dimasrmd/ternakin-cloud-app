from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib
import json
import logging
from pathlib import Path
import secrets
import sys
from urllib.parse import unquote, urlparse

# Pastikan modul `config` dapat diimpor baik dijalankan dari root repo maupun folder `backend/`
_BACKEND_DIR = str(Path(__file__).resolve().parent)
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from config import settings  # noqa: E402

# Twelve-Factor XI (Logs): Event stream ke stdout tanpa mengelola file log lokal
logging.basicConfig(
    stream=sys.stdout,
    level=getattr(logging, settings.log_level, logging.INFO),
    format="%(asctime)s [%(levelname)s] [%(name)s] %(message)s",
)
logger = logging.getLogger("ternakin.backend")


def _hash_password(password: str) -> str:
    return hashlib.sha256(
        f"{settings.password_salt}::{password}".encode("utf-8")
    ).hexdigest()


# Akun default untuk demo (berasal dari environment config) + penyimpanan akun baru dari Sign Up
USERS_STORE = [
    {
        "id": 1,
        "firstName": settings.default_demo_first_name,
        "lastName": settings.default_demo_last_name,
        "email": settings.default_demo_email,
        "passwordHash": _hash_password(settings.default_demo_password),
        "role": settings.default_demo_role,
    }
]
NEXT_USER_ID = 2

# Token sesi aktif: token -> user dict (tanpa passwordHash)
SESSIONS = {}

# Penyimpanan data in-memory (tanpa database, sesuai tahap cicilan Tugas 11)
DATA_STORE = {
    "ternak": [
        {
            "no": 1,
            "kode": "TRK001",
            "jenis": "Sapi",
            "ras": "Limousin",
            "gender": "Jantan",
            "umur": "2 Tahun",
            "tanggalLahir": "15/03/2024",
            "berat": "350.5",
            "status": "Sehat",
            "kandang": "1",
        },
        {
            "no": 2,
            "kode": "SP-010",
            "jenis": "Sapi",
            "ras": "Belgia",
            "gender": "Jantan",
            "umur": "4 Tahun",
            "tanggalLahir": "13/11/2022",
            "berat": "67",
            "status": "Sehat",
            "kandang": "1",
        },
        {
            "no": 3,
            "kode": "KM-010",
            "jenis": "Kambing",
            "ras": "Alpaccian",
            "gender": "Jantan",
            "umur": "4 Tahun",
            "tanggalLahir": "13/11/2022",
            "berat": "67",
            "status": "Sehat",
            "kandang": "4",
        },
    ],
    "pakan": [
        {
            "no": 1,
            "nama": "Dedak Ayam",
            "jenis": "Konsentrat",
            "stok": 250,
            "stokMin": 50,
            "satuan": "kg",
            "harga": "Rp 3000",
            "supplier": "Jamrud",
            "exp": "30/06/2027",
        },
        {
            "no": 2,
            "nama": "Konsentrat Sapi",
            "jenis": "Konsentrat",
            "stok": 201,
            "stokMin": 150,
            "satuan": "kg",
            "harga": "Rp 6000",
            "supplier": "Hengki",
            "exp": "29/11/2026",
        },
        {
            "no": 3,
            "nama": "Jerami Kering",
            "jenis": "Hijauan",
            "stok": 90,
            "stokMin": 100,
            "satuan": "kg",
            "harga": "Rp 2500",
            "supplier": "Hengki",
            "exp": "29/11/2026",
        },
    ],
    "kandang": [
        {
            "no": 1,
            "nama": "Kandang Nyong",
            "lokasi": "Area Utara",
            "jenis": "Sapi",
            "kapasitas": 20,
            "status": "Aktif",
        },
        {
            "no": 2,
            "nama": "Kandang Lor",
            "lokasi": "Area Utara",
            "jenis": "Ayam",
            "kapasitas": 20,
            "status": "Aktif",
        },
    ],
    "storage": [
        {
            "no": 1,
            "namaGudang": "Gudang Pakan Utama",
            "area": "Area Utara",
            "kategori": "Pakan",
            "kapasitasKg": 1000,
            "terpakaiKg": 541,
            "status": "Tersedia",
            "penanggungJawab": "Borjuis Botatuli",
        },
        {
            "no": 2,
            "namaGudang": "Gudang Hijauan & Jerami",
            "area": "Area Selatan",
            "kategori": "Hijauan",
            "kapasitasKg": 800,
            "terpakaiKg": 620,
            "status": "Hampir Penuh",
            "penanggungJawab": "Rina Kusuma",
        },
        {
            "no": 3,
            "namaGudang": "Ruang Obat & Vitamin",
            "area": "Area Tengah",
            "kategori": "Kesehatan",
            "kapasitasKg": 250,
            "terpakaiKg": 85,
            "status": "Tersedia",
            "penanggungJawab": "Budi Santoso",
        },
    ],
    "staff": [
        {
            "no": 1,
            "nama": "Borjuis Botatuli",
            "email": "hello@gmail.com",
            "role": "Inventory Manager",
            "area": "Area Utara",
            "status": "Aktif",
        },
        {
            "no": 2,
            "nama": "Rina Kusuma",
            "email": "rina@ternakin.id",
            "role": "Warehouse Staff",
            "area": "Area Selatan",
            "status": "Aktif",
        },
        {
            "no": 3,
            "nama": "Budi Santoso",
            "email": "budi@ternakin.id",
            "role": "System Administrator",
            "area": "Kantor Utama",
            "status": "Aktif",
        },
    ],
    "suppliers": [
        {
            "no": 1,
            "nama": "Jamrud",
            "kontak": "0812-3456-7890",
            "alamat": "Purwokerto Barat",
            "kategori": "Konsentrat",
            "status": "Aktif",
        },
        {
            "no": 2,
            "nama": "Hengki",
            "kontak": "0813-9876-5432",
            "alamat": "Banyumas",
            "kategori": "Pakan & Hijauan",
            "status": "Aktif",
        },
        {
            "no": 3,
            "nama": "Rico Lubis",
            "kontak": "0857-2233-4455",
            "alamat": "Cilacap",
            "kategori": "Logistik & Pakan",
            "status": "Aktif",
        },
    ],
}

INCOMING_STORE = {
    "itemsToReceive": [
        {
            "id": 1,
            "orderNo": "67678",
            "type": "Subscription",
            "orderDate": "16/11/2026",
            "estDelivery": "18/11/2026",
            "dueDate": "19/11/2026",
            "status": "Sending",
            "weight": "5kg",
            "vendor": "Rico Lubis",
            "qty": 20,
        },
        {
            "id": 2,
            "orderNo": "67679",
            "type": "Restock",
            "orderDate": "16/11/2026",
            "estDelivery": "18/11/2026",
            "dueDate": "19/11/2026",
            "status": "Sending",
            "weight": "5kg",
            "vendor": "Jamrud",
            "qty": 25,
        },
        {
            "id": 3,
            "orderNo": "67680",
            "type": "One-Time",
            "orderDate": "17/11/2026",
            "estDelivery": "20/11/2026",
            "dueDate": "22/11/2026",
            "status": "Pending",
            "weight": "10kg",
            "vendor": "Hengki",
            "qty": 15,
        },
    ],
    "tagItems": [
        {
            "id": 1,
            "tags": 2,
            "orderNo": "67678",
            "productCode": "TS-PM0",
            "description": "Dedak Ayam",
            "width": "200cm",
            "length": "-",
            "pcs": "6pcs",
            "weight": "5kg",
            "totalUnitCost": "Rp 20.000/pcs",
        },
        {
            "id": 2,
            "tags": 3,
            "orderNo": "67679",
            "productCode": "TS-KS1",
            "description": "Konsentrat Sapi",
            "width": "180cm",
            "length": "-",
            "pcs": "10pcs",
            "weight": "5kg",
            "totalUnitCost": "Rp 30.000/pcs",
        },
        {
            "id": 3,
            "tags": 1,
            "orderNo": "67680",
            "productCode": "TS-JR2",
            "description": "Jerami Kering",
            "width": "220cm",
            "length": "-",
            "pcs": "5pcs",
            "weight": "10kg",
            "totalUnitCost": "Rp 15.000/pcs",
        },
    ],
}

NEXT_NO = {
    "ternak": 4,
    "pakan": 4,
    "kandang": 3,
    "storage": 4,
    "staff": 4,
    "suppliers": 4,
}


def _public_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "firstName": user["firstName"],
        "lastName": user["lastName"],
        "email": user["email"],
        "role": user.get("role", "Warehouse Staff"),
    }


def _match_item(entity, item, identifier):
    if str(item.get("no")) == str(identifier):
        return True
    if entity == "ternak" and str(item.get("kode", "")).lower() == str(identifier).lower():
        return True
    return False


def _build_notifications():
    notifications = []
    calendar_events = []
    nid = 1

    for p in DATA_STORE["pakan"]:
        stok = int(p.get("stok", 0))
        stok_min = int(p.get("stokMin", 0))
        if stok <= stok_min:
            notifications.append(
                {
                    "id": f"notif-{nid}",
                    "type": "low_stock",
                    "title": f"Stok {p['nama']} menipis",
                    "detail": f"Tersisa {stok} {p.get('satuan', 'kg')} (minimum {stok_min} {p.get('satuan', 'kg')})",
                    "targetPath": "/inventory/pakan",
                }
            )
            nid += 1

        if p.get("exp"):
            calendar_events.append(
                {
                    "id": f"cal-exp-{p['no']}",
                    "date": p["exp"],
                    "category": "Kedaluwarsa Pakan",
                    "title": f"{p['nama']} ({p['stok']} {p.get('satuan', 'kg')})",
                    "targetPath": "/inventory/pakan",
                }
            )

    sending_orders = [
        it for it in INCOMING_STORE["itemsToReceive"] if it.get("status") == "Sending"
    ]
    if sending_orders:
        notifications.append(
            {
                "id": f"notif-{nid}",
                "type": "incoming",
                "title": f"{len(sending_orders)} pesanan Incoming sedang dikirim",
                "detail": "Periksa tab Incoming untuk membuat tag & menerima stok.",
                "targetPath": "/inventory/incoming",
            }
        )
        nid += 1

    for inc in INCOMING_STORE["itemsToReceive"]:
        if inc.get("status") != "Received":
            calendar_events.append(
                {
                    "id": f"cal-inc-{inc['id']}",
                    "date": inc.get("estDelivery", "-"),
                    "category": f"Pengiriman ({inc.get('status')})",
                    "title": f"Order #{inc['orderNo']} — {inc['vendor']} ({inc['qty']} unit)",
                    "targetPath": "/inventory/incoming",
                }
            )

    for s in DATA_STORE["storage"]:
        cap = int(s.get("kapasitasKg", 1)) or 1
        used = int(s.get("terpakaiKg", 0))
        if used / cap >= 0.75:
            notifications.append(
                {
                    "id": f"notif-{nid}",
                    "type": "storage",
                    "title": f"{s['namaGudang']} hampir penuh",
                    "detail": f"Terpakai {used}/{cap} kg ({round((used / cap) * 100)}%)",
                    "targetPath": "/inventory/storage",
                }
            )
            nid += 1

    return {
        "notifications": notifications,
        "calendarEvents": calendar_events,
    }


def _build_reports():
    total_ternak = len(DATA_STORE["ternak"])
    ternak_sehat = sum(
        1 for t in DATA_STORE["ternak"] if str(t.get("status", "")).lower() == "sehat"
    )
    total_stok_pakan = sum(int(p.get("stok", 0)) for p in DATA_STORE["pakan"])
    pakan_menipis = [
        p for p in DATA_STORE["pakan"] if int(p.get("stok", 0)) <= int(p.get("stokMin", 0))
    ]
    total_kandang = len(DATA_STORE["kandang"])
    total_kapasitas_kandang = sum(int(k.get("kapasitas", 0)) for k in DATA_STORE["kandang"])
    total_storage_cap = sum(int(s.get("kapasitasKg", 0)) for s in DATA_STORE["storage"])
    total_storage_used = sum(int(s.get("terpakaiKg", 0)) for s in DATA_STORE["storage"])
    incoming_sending = sum(
        1 for i in INCOMING_STORE["itemsToReceive"] if i.get("status") == "Sending"
    )
    incoming_received = sum(
        1 for i in INCOMING_STORE["itemsToReceive"] if i.get("status") == "Received"
    )

    return {
        "summary": {
            "totalTernak": total_ternak,
            "ternakSehat": ternak_sehat,
            "totalStokPakanKg": total_stok_pakan,
            "pakanMenipisCount": len(pakan_menipis),
            "totalKandang": total_kandang,
            "totalKapasitasKandang": total_kapasitas_kandang,
            "totalStorageCapacityKg": total_storage_cap,
            "totalStorageUsedKg": total_storage_used,
            "incomingSending": incoming_sending,
            "incomingReceived": incoming_received,
            "totalStaff": len(DATA_STORE["staff"]),
            "totalSuppliers": len(DATA_STORE["suppliers"]),
        },
        "ternak": DATA_STORE["ternak"],
        "pakan": DATA_STORE["pakan"],
        "kandang": DATA_STORE["kandang"],
        "incoming": INCOMING_STORE["itemsToReceive"],
        "storage": DATA_STORE["storage"],
    }


class TernakinHTTPHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        logger.info("%s - %s", self.client_address[0], format % args)

    def _send_json(self, status_code, payload):
        request_origin = self.headers.get("Origin", "")
        allowed_origin = settings.resolve_cors_origin(request_origin)
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", allowed_origin)
        if allowed_origin != "*":
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header(
            "Access-Control-Allow-Headers", "Content-Type, Accept, Authorization"
        )
        self.end_headers()
        self.wfile.write(
            json.dumps(payload, indent=2, ensure_ascii=False).encode("utf-8")
        )

    def _read_json_body(self):
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length == 0:
            return {}
        raw_body = self.rfile.read(content_length).decode("utf-8")
        return json.loads(raw_body)

    def _parse_route(self):
        path = urlparse(self.path).path.rstrip("/")
        parts = [unquote(p) for p in path.split("/") if p]
        return parts

    def _get_bearer_token(self):
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:].strip()
        return ""

    def do_OPTIONS(self):
        self._send_json(200, {"status": "ok"})

    def do_GET(self):
        parts = self._parse_route()

        if len(parts) == 0 or parts == ["api", "health"]:
            return self._send_json(
                200,
                {
                    "status": "success",
                    "service": settings.app_name,
                    "version": settings.api_version,
                    "environment": settings.app_env,
                    "twelveFactor": {
                        "codebase": "https://github.com/dimasrmd/ternakin-cloud-app",
                        "dependencies": [
                            "backend/environment.yml",
                            "backend/requirements.txt",
                            "backend/pyproject.toml",
                        ],
                        "configSource": (
                            ".env + os.environ"
                            if settings.dotenv_loaded
                            else "os.environ / defaults"
                        ),
                    },
                    "endpoints": [
                        "/api/health",
                        "/api/auth/register",
                        "/api/auth/login",
                        "/api/auth/me",
                        "/api/auth/logout",
                        "/api/dashboard",
                        "/api/ternak",
                        "/api/pakan",
                        "/api/kandang",
                        "/api/storage",
                        "/api/incoming",
                        "/api/staff",
                        "/api/suppliers",
                        "/api/reports",
                        "/api/notifications",
                    ],
                },
            )

        if parts == ["api", "auth", "me"]:
            token = self._get_bearer_token()
            user = SESSIONS.get(token)
            if not user:
                return self._send_json(
                    401, {"status": "error", "message": "Sesi tidak valid atau telah berakhir"}
                )
            return self._send_json(200, {"status": "success", "data": user})

        if parts == ["api", "dashboard"]:
            sending_count = sum(
                1 for i in INCOMING_STORE["itemsToReceive"] if i.get("status") == "Sending"
            )
            summary = {
                "total_jenis_ternak": len(DATA_STORE["ternak"]),
                "total_stok_pakan_kg": sum(
                    int(item.get("stok", 0)) for item in DATA_STORE["pakan"]
                ),
                "total_kandang": len(DATA_STORE["kandang"]),
                "total_kapasitas_kandang": sum(
                    int(item.get("kapasitas", 0)) for item in DATA_STORE["kandang"]
                ),
                "total_incoming": len(INCOMING_STORE["itemsToReceive"]),
                "incoming_sending_count": sending_count,
            }
            return self._send_json(200, {"status": "success", "data": summary})

        if parts == ["api", "incoming"]:
            return self._send_json(200, {"status": "success", "data": INCOMING_STORE})

        if parts == ["api", "reports"]:
            return self._send_json(200, {"status": "success", "data": _build_reports()})

        if parts == ["api", "notifications"]:
            return self._send_json(
                200, {"status": "success", "data": _build_notifications()}
            )

        if len(parts) >= 2 and parts[0] == "api" and parts[1] in DATA_STORE:
            entity = parts[1]
            items = DATA_STORE[entity]

            if len(parts) == 2:
                return self._send_json(200, {"status": "success", "data": items})

            if len(parts) == 3:
                identifier = parts[2]
                found = next(
                    (item for item in items if _match_item(entity, item, identifier)),
                    None,
                )
                if found:
                    return self._send_json(200, {"status": "success", "data": found})
                return self._send_json(
                    404,
                    {
                        "status": "error",
                        "message": f"Data {entity} dengan identifier {identifier} tidak ditemukan",
                    },
                )

        return self._send_json(
            404, {"status": "error", "message": "Endpoint tidak ditemukan"}
        )

    def do_POST(self):
        global NEXT_USER_ID
        parts = self._parse_route()

        try:
            body = self._read_json_body()
        except json.JSONDecodeError:
            return self._send_json(
                400, {"status": "error", "message": "Format JSON tidak valid"}
            )

        # Auth: Register
        if parts == ["api", "auth", "register"]:
            first_name = str(body.get("firstName", "")).strip()
            last_name = str(body.get("lastName", "")).strip()
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            role = str(body.get("role", "Warehouse Staff")).strip() or "Warehouse Staff"

            if not first_name or not email or not password:
                return self._send_json(
                    400,
                    {
                        "status": "error",
                        "message": "Nama depan, email, dan password wajib diisi",
                    },
                )
            if len(password) < 6:
                return self._send_json(
                    400,
                    {
                        "status": "error",
                        "message": "Password minimal 6 karakter",
                    },
                )
            if any(u["email"].lower() == email for u in USERS_STORE):
                return self._send_json(
                    409,
                    {
                        "status": "error",
                        "message": "Email sudah terdaftar. Silakan login menggunakan akun tersebut.",
                    },
                )

            new_user = {
                "id": NEXT_USER_ID,
                "firstName": first_name,
                "lastName": last_name,
                "email": email,
                "passwordHash": _hash_password(password),
                "role": role,
            }
            NEXT_USER_ID += 1
            USERS_STORE.append(new_user)

            # Sinkronkan otomatis ke daftar Staff
            full_name = f"{first_name} {last_name}".strip()
            if not any(s["email"].lower() == email for s in DATA_STORE["staff"]):
                staff_no = NEXT_NO["staff"]
                NEXT_NO["staff"] += 1
                DATA_STORE["staff"].append(
                    {
                        "no": staff_no,
                        "nama": full_name,
                        "email": email,
                        "role": role,
                        "area": "Area Utara",
                        "status": "Aktif",
                    }
                )

            token = secrets.token_hex(24)
            pub = _public_user(new_user)
            SESSIONS[token] = pub
            return self._send_json(
                201,
                {
                    "status": "success",
                    "message": "Akun berhasil dibuat",
                    "data": {"token": token, "user": pub},
                },
            )

        # Auth: Login
        if parts == ["api", "auth", "login"]:
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            user = next((u for u in USERS_STORE if u["email"].lower() == email), None)
            if not user or user["passwordHash"] != _hash_password(password):
                return self._send_json(
                    401,
                    {
                        "status": "error",
                        "message": "Email atau password salah",
                    },
                )

            token = secrets.token_hex(24)
            pub = _public_user(user)
            SESSIONS[token] = pub
            return self._send_json(
                200,
                {
                    "status": "success",
                    "message": "Login berhasil",
                    "data": {"token": token, "user": pub},
                },
            )

        # Auth: Logout
        if parts == ["api", "auth", "logout"]:
            token = self._get_bearer_token()
            SESSIONS.pop(token, None)
            return self._send_json(
                200, {"status": "success", "message": "Logout berhasil"}
            )

        # Incoming: Konfirmasi penerimaan barang (Step 2 -> masuk ke Pakan/Ternak)
        if parts == ["api", "incoming", "receive"]:
            order_no = str(body.get("orderNo", "")).strip()
            target = str(body.get("targetInventory", "pakan")).strip().lower()
            item_name = str(body.get("itemName", "Dedak Ayam")).strip() or "Dedak Ayam"
            qty = max(1, int(body.get("qty", 10)))
            jenis = str(body.get("jenis", "Konsentrat")).strip() or "Konsentrat"
            exp_date = str(body.get("exp", "31/12/2026")).strip() or "31/12/2026"
            supplier = str(body.get("vendor", "Rico Lubis")).strip() or "Rico Lubis"
            harga = str(body.get("harga", "Rp 5000")).strip() or "Rp 5000"

            updated_order = None
            for order in INCOMING_STORE["itemsToReceive"]:
                if str(order["orderNo"]) == order_no:
                    order["status"] = "Received"
                    updated_order = order
                    break

            created_inventory = None
            if target == "pakan":
                assigned_no = NEXT_NO["pakan"]
                NEXT_NO["pakan"] += 1
                created_inventory = {
                    "no": assigned_no,
                    "nama": item_name,
                    "jenis": jenis,
                    "stok": qty,
                    "stokMin": 50,
                    "satuan": "kg",
                    "harga": harga,
                    "supplier": supplier,
                    "exp": exp_date,
                }
                DATA_STORE["pakan"].append(created_inventory)
            elif target == "ternak":
                assigned_no = NEXT_NO["ternak"]
                NEXT_NO["ternak"] += 1
                created_inventory = {
                    "no": assigned_no,
                    "kode": f"TRK{assigned_no:03d}",
                    "jenis": jenis,
                    "ras": item_name,
                    "gender": "Jantan",
                    "umur": "1 Tahun",
                    "tanggalLahir": "01/01/2025",
                    "berat": str(qty),
                    "status": "Sehat",
                    "kandang": "1",
                }
                DATA_STORE["ternak"].append(created_inventory)

            return self._send_json(
                200,
                {
                    "status": "success",
                    "message": f"Order #{order_no} berhasil diterima dan dimasukkan ke {target}",
                    "data": {
                        "order": updated_order,
                        "createdItem": created_inventory,
                        "incoming": INCOMING_STORE,
                    },
                },
            )

        # Standard CRUD POST
        if len(parts) == 2 and parts[0] == "api" and parts[1] in DATA_STORE:
            entity = parts[1]
            if not isinstance(body, dict) or not body:
                return self._send_json(
                    400,
                    {"status": "error", "message": "Payload JSON tidak boleh kosong"},
                )

            assigned_no = NEXT_NO[entity]
            NEXT_NO[entity] += 1

            new_item = dict(body)
            new_item["no"] = assigned_no
            if entity == "ternak" and not new_item.get("kode"):
                new_item["kode"] = f"TRK{assigned_no:03d}"

            DATA_STORE[entity].append(new_item)
            return self._send_json(
                201,
                {
                    "status": "success",
                    "message": f"Data {entity} berhasil ditambahkan",
                    "data": new_item,
                },
            )

        return self._send_json(
            404, {"status": "error", "message": "Endpoint POST tidak valid"}
        )

    def do_PUT(self):
        parts = self._parse_route()

        try:
            body = self._read_json_body()
        except json.JSONDecodeError:
            return self._send_json(
                400, {"status": "error", "message": "Format JSON tidak valid"}
            )

        if len(parts) == 4 and parts[:3] == ["api", "incoming", "tags"]:
            tag_id = parts[3]
            for item in INCOMING_STORE["tagItems"]:
                if str(item["id"]) == str(tag_id):
                    if "tags" in body:
                        item["tags"] = max(0, int(body["tags"]))
                    return self._send_json(
                        200,
                        {
                            "status": "success",
                            "message": f"Tag incoming ({tag_id}) berhasil diperbarui",
                            "data": item,
                        },
                    )
            return self._send_json(
                404,
                {
                    "status": "error",
                    "message": f"Tag incoming dengan ID {tag_id} tidak ditemukan",
                },
            )

        if len(parts) == 3 and parts[0] == "api" and parts[1] in DATA_STORE:
            entity, identifier = parts[1], parts[2]
            for item in DATA_STORE[entity]:
                if _match_item(entity, item, identifier):
                    preserved_no = item["no"]
                    item.update(body)
                    item["no"] = preserved_no
                    return self._send_json(
                        200,
                        {
                            "status": "success",
                            "message": f"Data {entity} ({identifier}) berhasil diperbarui",
                            "data": item,
                        },
                    )

            return self._send_json(
                404,
                {
                    "status": "error",
                    "message": f"Data {entity} dengan identifier {identifier} tidak ditemukan",
                },
            )

        return self._send_json(
            404, {"status": "error", "message": "Endpoint PUT tidak valid"}
        )

    def do_DELETE(self):
        parts = self._parse_route()
        if len(parts) == 3 and parts[0] == "api" and parts[1] in DATA_STORE:
            entity, identifier = parts[1], parts[2]
            items = DATA_STORE[entity]
            for i, item in enumerate(items):
                if _match_item(entity, item, identifier):
                    deleted = items.pop(i)
                    return self._send_json(
                        200,
                        {
                            "status": "success",
                            "message": f"Data {entity} ({identifier}) berhasil dihapus",
                            "data": deleted,
                        },
                    )

            return self._send_json(
                404,
                {
                    "status": "error",
                    "message": f"Data {entity} dengan identifier {identifier} tidak ditemukan",
                },
            )

        return self._send_json(
            404, {"status": "error", "message": "Endpoint DELETE tidak valid"}
        )


def run(host: str | None = None, port: int | None = None):
    bind_host = host or settings.host
    bind_port = port or settings.port
    server = ThreadingHTTPServer((bind_host, bind_port), TernakinHTTPHandler)
    logger.info(
        "%s v%s [%s] berjalan di http://%s:%s (CORS=%s)",
        settings.app_name,
        settings.api_version,
        settings.app_env,
        bind_host,
        bind_port,
        ",".join(settings.cors_allowed_origins),
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        logger.info("Menerima sinyal berhenti, menutup server Back-End Ternakin...")
    finally:
        server.server_close()


if __name__ == "__main__":
    run()
