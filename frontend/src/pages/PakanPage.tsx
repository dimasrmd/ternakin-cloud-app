import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import { exportRowsToCsv, pakanApi, type PakanItem } from "@/lib/api";

const INITIAL_PAKAN: PakanItem[] = [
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
  {
    no: 2,
    nama: "Konsentrat Sapi",
    jenis: "Konsentrat",
    stok: 201,
    stokMin: 150,
    satuan: "kg",
    harga: "Rp 6000",
    supplier: "Hengki",
    exp: "29/11/2026",
  },
  {
    no: 3,
    nama: "Jerami Kering",
    jenis: "Hijauan",
    stok: 90,
    stokMin: 100,
    satuan: "kg",
    harga: "Rp 2500",
    supplier: "Hengki",
    exp: "29/11/2026",
  },
];

const DEFAULT_PAKAN_FORM: Omit<PakanItem, "no"> = {
  nama: "Jerami Kering",
  jenis: "Hijauan",
  stok: 180,
  stokMin: 50,
  satuan: "kg",
  harga: "Rp 2500",
  supplier: "Jamrud",
  exp: "15/08/2027",
};

export default function PakanPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJenis, setSelectedJenis] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [savedFilter, setSavedFilter] = useState("");
  const [extraFilterOpen, setExtraFilterOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState("");

  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState<PakanItem[]>(INITIAL_PAKAN);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<Omit<PakanItem, "no">>(
    DEFAULT_PAKAN_FORM
  );
  const [editingNo, setEditingNo] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<PakanItem | null>(null);

  const loadPakan = useCallback(async () => {
    try {
      const data = await pakanApi.list();
      if (Array.isArray(data)) {
        setRows(data);
      }
    } catch {
      // fallback data lokal
    }
  }, []);

  useEffect(() => {
    void loadPakan();
  }, [loadPakan]);

  const jenisOptions = Array.from(
    new Set(["Konsentrat", "Hijauan", ...rows.map((r) => r.jenis)])
  ).filter(Boolean);

  const supplierOptions = Array.from(
    new Set(rows.map((r) => r.supplier))
  ).filter(Boolean);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.nama} ${r.jenis} ${r.supplier}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesJenis = selectedJenis ? r.jenis === selectedJenis : true;
      const matchesSupplier = selectedSupplier
        ? r.supplier === selectedSupplier
        : true;
      const matchesSaved =
        savedFilter === "low_stock"
          ? r.stok <= r.stokMin
          : savedFilter === "konsentrat"
            ? r.jenis.toLowerCase() === "konsentrat"
            : savedFilter === "hijauan"
              ? r.jenis.toLowerCase() === "hijauan"
              : true;
      return matchesQuery && matchesJenis && matchesSupplier && matchesSaved;
    })
    .sort((a, b) =>
      sortAsc ? a.nama.localeCompare(b.nama) : b.nama.localeCompare(a.nama)
    );

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedRows = filtered.slice(startIdx, startIdx + rowsPerPage);
  const rangeLabel =
    filtered.length === 0
      ? "0 of 0"
      : `${startIdx + 1}-${Math.min(startIdx + rowsPerPage, filtered.length)} of ${filtered.length}`;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextNo = rows.reduce((max, r) => Math.max(max, r.no), 0) + 1;
    const payload: PakanItem = { no: nextNo, ...newForm };

    try {
      const created = await pakanApi.create(payload);
      setRows((prev) => [...prev, created ?? payload]);
      setFeedback(`Data pakan ${payload.nama} berhasil ditambahkan.`);
    } catch {
      setRows((prev) => [...prev, payload]);
      setFeedback(`Data pakan ${payload.nama} ditambahkan (lokal).`);
    }
    setShowAddForm(false);
    setNewForm(DEFAULT_PAKAN_FORM);
  };

  const handleStartEdit = (row: PakanItem) => {
    setEditingNo(row.no);
    setEditDraft({ ...row });
  };

  const handleSaveEdit = async () => {
    if (!editDraft || editingNo === null) return;
    try {
      const updated = await pakanApi.update(editingNo, editDraft);
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? (updated ?? editDraft) : r))
      );
      setFeedback(`Data pakan ${editDraft.nama} berhasil diperbarui.`);
    } catch {
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? editDraft : r))
      );
      setFeedback(`Data pakan ${editDraft.nama} diperbarui (lokal).`);
    }
    setEditingNo(null);
    setEditDraft(null);
  };

  const handleDelete = async (row: PakanItem) => {
    try {
      await pakanApi.remove(row.no);
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data pakan ${row.nama} berhasil dihapus.`);
    } catch {
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data pakan ${row.nama} dihapus (lokal).`);
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      "data-pakan.csv",
      [
        { key: "no", label: "No" },
        { key: "nama", label: "Nama" },
        { key: "jenis", label: "Jenis Pakan" },
        { key: "stok", label: "Stok" },
        { key: "stokMin", label: "Stok Minimum" },
        { key: "satuan", label: "Satuan" },
        { key: "harga", label: "Harga/satuan" },
        { key: "supplier", label: "Supplier" },
        { key: "exp", label: "Tanggal Kedaluwarsa" },
      ],
      filtered
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedJenis("");
    setSavedFilter("");
    setSelectedSupplier("");
    setCurrentPage(1);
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
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          filterLabel="Jenis"
          filterOptions={jenisOptions}
          selectedFilter={selectedJenis}
          onFilterChange={(val) => {
            setSelectedJenis(val);
            setCurrentPage(1);
          }}
          sortAsc={sortAsc}
          onToggleSort={() => setSortAsc((p) => !p)}
          savedFilters={[
            { label: "Stok Menipis (≤ Min)", value: "low_stock" },
            { label: "Jenis Konsentrat", value: "konsentrat" },
            { label: "Jenis Hijauan", value: "hijauan" },
          ]}
          selectedSavedFilter={savedFilter}
          onSavedFilterChange={(val) => {
            setSavedFilter(val);
            setCurrentPage(1);
          }}
          extraFilterOpen={extraFilterOpen}
          onToggleExtraFilter={() => setExtraFilterOpen((p) => !p)}
          hasActiveExtraFilter={Boolean(selectedSupplier || savedFilter)}
        />

        {extraFilterOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] font-medium text-[#52525c]">
                Filter Lanjutan:
              </span>
              <select
                value={selectedSupplier}
                onChange={(e) => {
                  setSelectedSupplier(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-1.5 text-[13px] text-[#09090b] focus:outline-none"
              >
                <option value="">Semua Supplier</option>
                {supplierOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="rounded-[8px] bg-[#e4e4e7] px-3 py-1.5 text-[13px] font-medium text-[#27272a] hover:bg-[#d4d4d8]"
            >
              Reset Filter
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center rounded-[10px] bg-[#e4e4e7] p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode("viewing");
                setEditingNo(null);
                setEditDraft(null);
              }}
              className={`rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                mode === "viewing"
                  ? "bg-[#d4d4d8] text-[#09090b]"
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
            onClick={() => setShowAddForm((prev) => !prev)}
            className="rounded-[8px] bg-[#9f9fa9] px-4 py-2 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#71717b] hover:text-white"
          >
            {showAddForm ? "Batal" : "Tambah"}
          </button>
        </div>

        {feedback && (
          <div className="flex items-center justify-between rounded-[8px] border border-[#d4d4d8] bg-[#f4f4f5] px-4 py-2 text-[13px] text-[#27272a]">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-[12px] font-medium text-[#71717b] hover:text-[#09090b]"
            >
              Tutup
            </button>
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={(e) => void handleCreateSubmit(e)}
            className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#d4d4d8] bg-[#f8fafc] p-4 sm:grid-cols-3 lg:grid-cols-5"
          >
            <input
              type="text"
              required
              value={newForm.nama}
              onChange={(e) => setNewForm({ ...newForm, nama: e.target.value })}
              placeholder="Nama Pakan"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.jenis}
              onChange={(e) =>
                setNewForm({ ...newForm, jenis: e.target.value })
              }
              placeholder="Jenis Pakan"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="number"
              required
              min={0}
              value={newForm.stok}
              onChange={(e) =>
                setNewForm({ ...newForm, stok: Number(e.target.value) || 0 })
              }
              placeholder="Stok"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="number"
              required
              min={0}
              value={newForm.stokMin}
              onChange={(e) =>
                setNewForm({
                  ...newForm,
                  stokMin: Number(e.target.value) || 0,
                })
              }
              placeholder="Stok Minimum"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.satuan}
              onChange={(e) =>
                setNewForm({ ...newForm, satuan: e.target.value })
              }
              placeholder="Satuan"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.harga}
              onChange={(e) =>
                setNewForm({ ...newForm, harga: e.target.value })
              }
              placeholder="Harga/satuan"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.supplier}
              onChange={(e) =>
                setNewForm({ ...newForm, supplier: e.target.value })
              }
              placeholder="Supplier"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.exp}
              onChange={(e) => setNewForm({ ...newForm, exp: e.target.value })}
              placeholder="Kedaluwarsa (DD/MM/YYYY)"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <button
              type="submit"
              className="rounded-[8px] bg-[#09090b] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#27272a]"
            >
              Simpan
            </button>
          </form>
        )}

        <section className="flex flex-col gap-3">
          <h1 className="text-[18px] font-semibold text-[#09090b]">Pakan</h1>

          <div className="flex min-h-[480px] flex-col justify-between rounded-[12px] bg-[#e4e4e7] p-6">
            <div>
              <div className="flex items-center justify-end border-b border-[#d4d4d8] pb-3">
                <button
                  type="button"
                  onClick={handleExport}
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
                      <th className="pb-3 pr-4">Tanggal Kedaluwarsa</th>
                      {mode === "edit" && <th className="pb-3">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.map((row) => {
                      const isEditing = editingNo === row.no && editDraft;
                      return (
                        <tr key={row.no} className="text-[#09090b]">
                          <td className="py-2.5 pr-4">{row.no}</td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.nama}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    nama: e.target.value,
                                  })
                                }
                                className="w-32 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.nama
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.jenis}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    jenis: e.target.value,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.jenis
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editDraft.stok}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    stok: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-20 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.stok
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editDraft.stokMin}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    stokMin: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-20 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.stokMin
                            )}
                          </td>
                          <td className="py-2.5 pr-4">{row.satuan}</td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.harga}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    harga: e.target.value,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.harga
                            )}
                          </td>
                          <td className="py-2.5 pr-4">{row.supplier}</td>
                          <td className="py-2.5 pr-4">{row.exp}</td>
                          {mode === "edit" && (
                            <td className="py-2.5">
                              <div className="flex items-center gap-2">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => void handleSaveEdit()}
                                      className="rounded bg-[#09090b] px-2.5 py-1 text-[12px] font-medium text-white hover:bg-[#27272a]"
                                    >
                                      Simpan
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingNo(null);
                                        setEditDraft(null);
                                      }}
                                      className="rounded bg-[#d4d4d8] px-2.5 py-1 text-[12px] font-medium text-[#27272a]"
                                    >
                                      Batal
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEdit(row)}
                                      className="rounded bg-[#d4d4d8] px-2.5 py-1 text-[12px] font-medium text-[#09090b] hover:bg-[#9f9fa9]"
                                    >
                                      Ubah
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void handleDelete(row)}
                                      className="rounded bg-[#27272a] px-2.5 py-1 text-[12px] font-medium text-white hover:bg-[#09090b]"
                                    >
                                      Hapus
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t border-[#d4d4d8] pt-3">
              <TablePagination
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(val) => {
                  setRowsPerPage(val);
                  setCurrentPage(1);
                }}
                rangeLabel={rangeLabel}
                onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                onNext={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              />
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
