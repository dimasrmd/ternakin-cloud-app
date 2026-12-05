import { useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";

const INITIAL_PAKAN = [
  {
    no: 1,
    nama: "Dedek Ayam",
    jenis: "Konsentrat",
    stok: 250,
    stokMin: 50,
    satuan: "kg",
    harga: "Rp 3000",
    supplier: "Jamrud",
    exp: "30/06/2027",
  },
  {
    no: 2,
    nama: "Dedek Ayam",
    jenis: "Konsentrat",
    stok: 201,
    stokMin: 150,
    satuan: "kg",
    harga: "Rp 6000",
    supplier: "Hengki",
    exp: "29/11/2006",
  },
  {
    no: 3,
    nama: "Dedek Ayam",
    jenis: "Konsentrat",
    stok: 201,
    stokMin: 150,
    satuan: "kg",
    harga: "Rp 6000",
    supplier: "Hengki",
    exp: "29/11/2006",
  },
];

export default function PakanPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJenis, setSelectedJenis] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState(INITIAL_PAKAN);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.nama} ${r.jenis} ${r.supplier}`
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
        nama: "Jerami Kering",
        jenis: "Hijauan",
        stok: 180,
        stokMin: 50,
        satuan: "kg",
        harga: "Rp 2500",
        supplier: "Jamrud",
        exp: "12/09/2027",
      },
    ]);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: "Inventory", href: "/inventory/incoming" },
        { label: "Pakan" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <InventoryToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterLabel="Jenis"
          filterOptions={["Konsentrat", "Hijauan"]}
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
          <h1 className="text-[18px] font-semibold text-[#09090b]">Pakan</h1>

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
                <table className="w-full min-w-[820px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-3 pr-4">No</th>
                      <th className="pb-3 pr-4">Nama</th>
                      <th className="pb-3 pr-4">Jenis Pakan</th>
                      <th className="pb-3 pr-4">Stok</th>
                      <th className="pb-3 pr-4">Stok Minimum</th>
                      <th className="pb-3 pr-4">Satuan</th>
                      <th className="pb-3 pr-4">Harga/satuan</th>
                      <th className="pb-3 pr-4">Supplier</th>
                      <th className="pb-3">Tanggal Kedaluarsa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((row) => (
                      <tr key={row.no} className="text-[#09090b]">
                        <td className="py-2.5 pr-4">{row.no}</td>
                        <td className="py-2.5 pr-4">{row.nama}</td>
                        <td className="py-2.5 pr-4">{row.jenis}</td>
                        <td className="py-2.5 pr-4">{row.stok}</td>
                        <td className="py-2.5 pr-4">{row.stokMin}</td>
                        <td className="py-2.5 pr-4">{row.satuan}</td>
                        <td className="py-2.5 pr-4">{row.harga}</td>
                        <td className="py-2.5 pr-4">{row.supplier}</td>
                        <td className="py-2.5">{row.exp}</td>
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
