import { useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";

const INITIAL_KANDANG = [
  {
    no: 1,
    nama: "Kandang Nyong",
    lokasi: "Area Utara",
    jenis: "Sapi",
    kapasitas: 20,
    status: "Aktif",
  },
  {
    no: 2,
    nama: "Kandang Lor",
    lokasi: "Area Utara",
    jenis: "Ayam",
    kapasitas: 20,
    status: "Aktif",
  },
];

export default function KandangPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJenis, setSelectedJenis] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState(INITIAL_KANDANG);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.nama} ${r.lokasi} ${r.jenis} ${r.status}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesJenis = selectedJenis ? r.jenis === selectedJenis : true;
      return matchesQuery && matchesJenis;
    })
    .sort((a, b) =>
      sortAsc ? a.nama.localeCompare(b.nama) : b.nama.localeCompare(a.nama)
    );

  const handleAdd = () => {
    const nextNo = rows.length + 1;
    setRows((prev) => [
      ...prev,
      {
        no: nextNo,
        nama: `Kandang Selatan ${nextNo}`,
        lokasi: "Area Selatan",
        jenis: "Kambing",
        kapasitas: 25,
        status: "Aktif",
      },
    ]);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: "Inventory", href: "/inventory/incoming" },
        { label: "Kandang" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <InventoryToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterLabel="Jenis"
          filterOptions={["Sapi", "Ayam", "Kambing"]}
          selectedFilter={selectedJenis}
          onFilterChange={setSelectedJenis}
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
          <h1 className="text-[18px] font-semibold text-[#09090b]">Kandang</h1>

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
                <table className="w-full min-w-[640px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-3 pr-4">No</th>
                      <th className="pb-3 pr-4">Nama</th>
                      <th className="pb-3 pr-4">Lokasi</th>
                      <th className="pb-3 pr-4">Jenis</th>
                      <th className="pb-3 pr-4">Kapasitas</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((row) => (
                      <tr key={row.no} className="text-[#09090b]">
                        <td className="py-2.5 pr-4">{row.no}</td>
                        <td className="py-2.5 pr-4">{row.nama}</td>
                        <td className="py-2.5 pr-4">{row.lokasi}</td>
                        <td className="py-2.5 pr-4">{row.jenis}</td>
                        <td className="py-2.5 pr-4">{row.kapasitas}</td>
                        <td className="py-2.5">
                          <span className="inline-block rounded-full bg-[#d4d4d8] px-2.5 py-0.5 text-[14px] font-medium text-[#09090b]">
                            {row.status}
                          </span>
                        </td>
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
