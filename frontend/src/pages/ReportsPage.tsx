import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { exportRowsToCsv, reportsApi, type ReportsData } from "@/lib/api";

type ReportCategory = "semua" | "ternak" | "pakan" | "kandang" | "incoming";

const FALLBACK_REPORTS: ReportsData = {
  summary: {
    totalTernak: 3,
    ternakSehat: 3,
    totalStokPakanKg: 541,
    pakanMenipisCount: 1,
    totalKandang: 2,
    totalKapasitasKandang: 40,
    totalStorageCapacityKg: 2050,
    totalStorageUsedKg: 1246,
    incomingSending: 2,
    incomingReceived: 0,
    totalStaff: 3,
    totalSuppliers: 3,
  },
  ternak: [
    {
      no: 1,
      kode: "TRK001",
      jenis: "Sapi",
      ras: "Limousin",
      gender: "Jantan",
      umur: "2 Tahun",
      tanggalLahir: "15/03/2024",
      berat: "350.5",
      status: "Sehat",
      kandang: "1",
    },
  ],
  pakan: [
    {
      no: 1,
      nama: "Dedak Ayam",
      jenis: "Konsentrat",
      stok: 250,
      stokMin: 50,
      satuan: "kg",
      harga: "Rp 3000",
      supplier: "Jamrud",
      exp: "30/06/2027",
    },
  ],
  kandang: [
    {
      no: 1,
      nama: "Kandang Nyong",
      lokasi: "Area Utara",
      jenis: "Sapi",
      kapasitas: 20,
      status: "Aktif",
    },
  ],
  incoming: [
    {
      id: 1,
      orderNo: "67678",
      type: "Subscription",
      orderDate: "16/11/2026",
      estDelivery: "18/11/2026",
      dueDate: "19/11/2026",
      status: "Sending",
      weight: "5kg",
      vendor: "Rico Lubis",
      qty: 20,
    },
  ],
  storage: [],
};

interface FlatReportRow {
  no: number;
  kategori: string;
  item: string;
  detail: string;
  jumlah: string;
  status: string;
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData>(FALLBACK_REPORTS);
  const [category, setCategory] = useState<ReportCategory>("semua");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    reportsApi
      .get()
      .then((res) => {
        if (res?.summary) {
          setData(res);
        }
      })
      .catch(() => {
        // fallback lokal
      });
  }, []);

  const allRows: FlatReportRow[] = [];
  let seq = 1;

  if (category === "semua" || category === "ternak") {
    for (const t of data.ternak) {
      allRows.push({
        no: seq++,
        kategori: "Ternak",
        item: `${t.kode} — ${t.jenis} ${t.ras}`,
        detail: `${t.gender}, ${t.umur}, Kandang ${t.kandang}`,
        jumlah: `${t.berat} kg`,
        status: t.status,
      });
    }
  }
  if (category === "semua" || category === "pakan") {
    for (const p of data.pakan) {
      allRows.push({
        no: seq++,
        kategori: "Pakan",
        item: p.nama,
        detail: `${p.jenis} • Supplier: ${p.supplier} • Exp: ${p.exp}`,
        jumlah: `${p.stok} ${p.satuan}`,
        status: p.stok <= p.stokMin ? "Stok Menipis" : "Aman",
      });
    }
  }
  if (category === "semua" || category === "kandang") {
    for (const k of data.kandang) {
      allRows.push({
        no: seq++,
        kategori: "Kandang",
        item: k.nama,
        detail: `${k.lokasi} • Jenis: ${k.jenis}`,
        jumlah: `Kapasitas ${k.kapasitas}`,
        status: k.status,
      });
    }
  }
  if (category === "semua" || category === "incoming") {
    for (const inc of data.incoming) {
      allRows.push({
        no: seq++,
        kategori: "Incoming",
        item: `Order #${inc.orderNo} (${inc.type})`,
        detail: `Vendor: ${inc.vendor} • Est: ${inc.estDelivery}`,
        jumlah: `${inc.qty} unit`,
        status: inc.status,
      });
    }
  }

  const filteredRows = allRows.filter((r) =>
    `${r.kategori} ${r.item} ${r.detail} ${r.status}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const handleExportCsv = () => {
    exportRowsToCsv(
      `laporan-inventaris-${category}.csv`,
      [
        { key: "no", label: "No" },
        { key: "kategori", label: "Kategori" },
        { key: "item", label: "Item" },
        { key: "detail", label: "Detail" },
        { key: "jumlah", label: "Jumlah / Ukuran" },
        { key: "status", label: "Status" },
      ],
      filteredRows
    );
  };

  const s = data.summary;

  return (
    <AppShell breadcrumbs={[{ label: "Reports" }]}>
      <div className="flex flex-col gap-5">
        {/* Ringkasan Metrik Laporan */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[13px] font-medium text-[#71717b]">
              Populasi Ternak
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {s.totalTernak} Ekor
            </p>
            <p className="mt-1 text-[12px] text-[#52525c]">
              {s.ternakSehat} berstatus Sehat
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[13px] font-medium text-[#71717b]">
              Total Stok Pakan
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {s.totalStokPakanKg} kg
            </p>
            <p className="mt-1 text-[12px] text-[#52525c]">
              {s.pakanMenipisCount} item di bawah stok minimum
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[13px] font-medium text-[#71717b]">
              Kandang &amp; Kapasitas
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {s.totalKandang} Unit
            </p>
            <p className="mt-1 text-[12px] text-[#52525c]">
              Total kapasitas {s.totalKapasitasKandang} ekor
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[13px] font-medium text-[#71717b]">
              Pengiriman Incoming
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {s.incomingSending} Sending
            </p>
            <p className="mt-1 text-[12px] text-[#52525c]">
              {s.incomingReceived} sudah diterima (Received)
            </p>
          </div>
        </section>

        {/* Filter Kategori & Tombol Export */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center rounded-[10px] bg-[#e4e4e7] p-0.5">
            {(
              [
                ["semua", "Semua"],
                ["ternak", "Ternak"],
                ["pakan", "Pakan"],
                ["kandang", "Kandang"],
                ["incoming", "Incoming"],
              ] as [ReportCategory, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCategory(val)}
                className={`rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                  category === val
                    ? "bg-[#d4d4d8] text-[#09090b]"
                    : "text-[#71717b] hover:text-[#09090b]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-[8px] bg-[#f4f4f5] px-3 py-2">
              <img
                src="/assets/imgTablerIconSearch1.svg"
                alt=""
                width={16}
                height={16}
                className="size-4 opacity-60"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari laporan..."
                className="w-40 bg-transparent text-[13px] text-[#09090b] placeholder:text-[#71717b] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 rounded-[8px] bg-[#9f9fa9] px-3.5 py-2 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#71717b] hover:text-white"
            >
              <span>Export CSV</span>
              <img
                src="/assets/imgTablerIconDownload.svg"
                alt=""
                width={16}
                height={16}
                className="size-4"
              />
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-[8px] bg-[#d4d4d8] px-3.5 py-2 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#c4c4ca]"
            >
              <span>Cetak / PDF</span>
              <img
                src="/assets/imgTablerIconFileDescription.svg"
                alt=""
                width={16}
                height={16}
                className="size-4"
              />
            </button>
          </div>
        </div>

        {/* Tabel Rekap Laporan */}
        <section className="flex flex-col gap-3">
          <h1 className="text-[18px] font-semibold text-[#09090b]">
            Rekap Laporan Inventaris
          </h1>
          <div className="min-h-[420px] rounded-[12px] bg-[#e4e4e7] p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[#d4d4d8] font-medium text-[#09090b]">
                    <th className="pb-3 pr-4">No</th>
                    <th className="pb-3 pr-4">Kategori</th>
                    <th className="pb-3 pr-4">Item</th>
                    <th className="pb-3 pr-4">Detail</th>
                    <th className="pb-3 pr-4">Jumlah / Ukuran</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.no} className="text-[#09090b]">
                      <td className="py-2.5 pr-4">{row.no}</td>
                      <td className="py-2.5 pr-4 font-medium">
                        {row.kategori}
                      </td>
                      <td className="py-2.5 pr-4">{row.item}</td>
                      <td className="py-2.5 pr-4 text-[#52525c]">
                        {row.detail}
                      </td>
                      <td className="py-2.5 pr-4">{row.jumlah}</td>
                      <td className="py-2.5">
                        <span className="inline-block rounded-full bg-[#d4d4d8] px-2.5 py-0.5 text-[13px] font-medium text-[#09090b]">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-[14px] text-[#71717b]"
                      >
                        Tidak ada data laporan yang cocok.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
