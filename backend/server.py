from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from urllib.parse import unquote, urlparse

# Penyimpanan data in-memory (tanpa database, sesuai tahap cicilan Tugas 11)
# Struktur field diselaraskan 100% dengan Front-End React (Tugas 9 & 11)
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
            "stok": 180,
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
            "id": 3,
            "orderNo": "67680",
            "type": "Subscription",
            "orderDate": "16/11/2026",
            "estDelivery": "18/11/2026",
            "dueDate": "19/11/2026",
            "status": "Sending",
            "weight": "5kg",
            "vendor": "Rico Lubis",
            "qty": 20,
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
            "tags": 2,
            "orderNo": "67679",
            "productCode": "TS-PM0",
            "description": "Dedak Ayam",
            "width": "200cm",
            "length": "-",
            "pcs": "6pcs",
            "weight": "5kg",
            "totalUnitCost": "Rp 20.000/pcs",
        },
        {
            "id": 3,
            "tags": 2,
            "orderNo": "67680",
            "productCode": "TS-PM0",
            "description": "Dedak Ayam",
            "width": "200cm",
            "length": "-",
            "pcs": "6pcs",
            "weight": "5kg",
            "totalUnitCost": "Rp 20.000/pcs",
        },
    ],
}

# Counter auto-increment agar nomor unik tidak pernah bentrok setelah DELETE
NEXT_NO = {
    "ternak": 4,
    "pakan": 4,
    "kandang": 3,
}


def _match_item(entity, item, identifier):
    """Mencocokkan item berdasarkan `no` (int/str) atau `kode` (khusus ternak)."""
    if str(item.get("no")) == str(identifier):
        return True
    if entity == "ternak" and str(item.get("kode", "")).lower() == str(identifier).lower():
        return True
    return False


class TernakinHTTPHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code, payload):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        # Mengizinkan komunikasi HTTP lintas-origin dari Front-End React (Vite)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.end_headers()
        self.wfile.write(json.dumps(payload, indent=2, ensure_ascii=False).encode("utf-8"))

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

    # Menangani preflight request HTTP OPTIONS (CORS) dari browser
    def do_OPTIONS(self):
        self._send_json(200, {"status": "ok"})

    # READ (GET): Health check, ringkasan dashboard, incoming, atau entitas inventaris
    def do_GET(self):
        parts = self._parse_route()

        if len(parts) == 0 or parts == ["api", "health"]:
            return self._send_json(
                200,
                {
                    "status": "success",
                    "service": "Ternakin Back-End HTTP/JSON API",
                    "endpoints": [
                        "/api/health",
                        "/api/dashboard",
                        "/api/ternak",
                        "/api/pakan",
                        "/api/kandang",
                        "/api/incoming",
                    ],
                },
            )

        if parts == ["api", "dashboard"]:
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
            }
            return self._send_json(200, {"status": "success", "data": summary})

        if parts == ["api", "incoming"]:
            return self._send_json(200, {"status": "success", "data": INCOMING_STORE})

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

    # CREATE (POST): Menambahkan data baru ke Ternak, Pakan, atau Kandang
    def do_POST(self):
        parts = self._parse_route()
        if len(parts) == 2 and parts[0] == "api" and parts[1] in DATA_STORE:
            entity = parts[1]
            try:
                body = self._read_json_body()
            except json.JSONDecodeError:
                return self._send_json(
                    400, {"status": "error", "message": "Format JSON tidak valid"}
                )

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

    # UPDATE (PUT): Memperbarui data inventaris atau jumlah tag incoming
    def do_PUT(self):
        parts = self._parse_route()

        if len(parts) == 4 and parts[:3] == ["api", "incoming", "tags"]:
            tag_id = parts[3]
            try:
                body = self._read_json_body()
            except json.JSONDecodeError:
                return self._send_json(
                    400, {"status": "error", "message": "Format JSON tidak valid"}
                )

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
            try:
                body = self._read_json_body()
            except json.JSONDecodeError:
                return self._send_json(
                    400, {"status": "error", "message": "Format JSON tidak valid"}
                )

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

    # DELETE (DELETE): Menghapus data berdasarkan `no` (atau `kode`)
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


def run(host="0.0.0.0", port=8000):
    server = HTTPServer((host, port), TernakinHTTPHandler)
    print(f"Server Back-End Ternakin berjalan di http://localhost:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    run()
