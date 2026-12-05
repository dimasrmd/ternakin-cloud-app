import { useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";

const INITIAL_TERNAK = [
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
  {
    no: 2,
    kode: "SP-010",
    jenis: "Sapi",
    ras: "Belgia",
    gender: "Jantan",
    umur: "4 Tahun",
    tanggalLahir: "13/11/2022",
    berat: "67",
    status: "Sehat",
    kandang: "1",
  },
  {
    no: 3,
    kode: "KM-010",
    jenis: "Kambing",
    ras: "Alpaccian",
    gender: "Jantan",
    umur: "4 Tahun",
    tanggalLahir: "13/11/2022",
    berat: "67",
    status: "Sehat",
    kandang: "4",
  },
];

export default function TernakPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRas, setSelectedRas] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState(INITIAL_TERNAK);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.kode} ${r.jenis} ${r.ras} ${r.status}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesRas = selectedRas ? r.ras === selectedRas : true;
      return matchesQuery && matchesRas;
    })
    .sort((a, b) =>
      sortAsc ? a.kode.localeCompare(b.kode) : b.kode.localeCompare(a.kode)
    );

  const handleAdd = () => {
    const nextNo = rows.length + 1;
    setRows((prev) => [
      ...prev,
      {
        no: nextNo,
        kode: `TRK00${nextNo}`,
        jenis: "Sapi",
        ras: "Limousin",
        gender: "Betina",
        umur: "1 Tahun",
        tanggalLahir: "01/05/2025",
        berat: "210",
        status: "Sehat",
        kandang: "2",
      },
    ]);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: "Inventory", href: "/inventory/incoming" },
        { label: "Ternak" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <InventoryToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterLabel="Ras"
          filterOptions={["Limousin", "Belgia", "Alpaccian"]}
          selectedFilter={selectedRas}
          onFilterChange={setSelectedRas}
          sortAsc={sortAsc}
          onToggleSort={() => setSortAsc((p) => !p)}
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center rounded-[10px] bg-[#e4e4e7] p-0.5">
            <button
              type="button"
              onClick={() => setMode("viewing")}
              className={`rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                mode === "viewing"
                  ? "bg-[#d4d4d8] text-[#71717b]"
                  : "text-[#71717b] hover:text-[#09090b]"
              }`}
            >
              Viewing
            </button>
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                mode === "edit"
                  ? "bg-[#d4d4d8] text-[#09090b]"
                  : "text-[#71717b] hover:text-[#09090b]"
              }`}
            >
              Edit
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="rounded-[8px] bg-[#9f9fa9] px-4 py-2 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#71717b] hover:text-white"
          >
            Tambah
          </button>
        </div>

        <section className="flex flex-col gap-3">
          <h1 className="text-[18px] font-semibold text-[#09090b]">Ternak</h1>

          <div className="flex min-h-[480px] flex-col justify-between rounded-[12px] bg-[#e4e4e7] p-6">
            <div>
              <div className="flex items-center justify-end border-b border-[#d4d4d8] pb-3">
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-[15px] font-medium text-[#71717b] transition-colors hover:text-[#09090b]"
                >
                  <span>Export</span>
                  <img
                    src="/assets/imgTablerIconFileDescription.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="size-5"
                  />
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-3 pr-4">No</th>
                      <th className="pb-3 pr-4">Kode Ternak</th>
                      <th className="pb-3 pr-4">Jenis Ternak</th>
                      <th className="pb-3 pr-4">Ras</th>
                      <th className="pb-3 pr-4">Gender</th>
                      <th className="pb-3 pr-4">Umur</th>
                      <th className="pb-3 pr-4">Tanggal Lahir</th>
                      <th className="pb-3 pr-4">Berat (kg)</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Kandang</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((row) => (
                      <tr key={row.no} className="text-[#09090b]">
                        <td className="py-2.5 pr-4">{row.no}</td>
                        <td className="py-2.5 pr-4">{row.kode}</td>
                        <td className="py-2.5 pr-4">{row.jenis}</td>
                        <td className="py-2.5 pr-4">{row.ras}</td>
                        <td className="py-2.5 pr-4">{row.gender}</td>
                        <td className="py-2.5 pr-4">{row.umur}</td>
                        <td className="py-2.5 pr-4">{row.tanggalLahir}</td>
                        <td className="py-2.5 pr-4">{row.berat}</td>
                        <td className="py-2.5 pr-4">
                          <span className="inline-block rounded-full bg-[#d4d4d8] px-2.5 py-0.5 text-[14px] font-medium text-[#09090b]">
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5">{row.kandang}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t border-[#d4d4d8] pt-3">
              <TablePagination
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={setRowsPerPage}
                rangeLabel="1-5 of 14"
              />
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
