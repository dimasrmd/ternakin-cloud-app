import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import { exportRowsToCsv, storageApi, type StorageItem } from "@/lib/api";

const INITIAL_STORAGE: StorageItem[] = [
  {
    no: 1,
    namaGudang: "Gudang Pakan Utama",
    area: "Area Utara",
    kategori: "Pakan",
    kapasitasKg: 1000,
    terpakaiKg: 541,
    status: "Tersedia",
    penanggungJawab: "Borjuis Botatuli",
  },
  {
    no: 2,
    namaGudang: "Gudang Hijauan & Jerami",
    area: "Area Selatan",
    kategori: "Hijauan",
    kapasitasKg: 800,
    terpakaiKg: 620,
    status: "Hampir Penuh",
    penanggungJawab: "Rina Kusuma",
  },
  {
    no: 3,
    namaGudang: "Ruang Obat & Vitamin",
    area: "Area Tengah",
    kategori: "Kesehatan",
    kapasitasKg: 250,
    terpakaiKg: 85,
    status: "Tersedia",
    penanggungJawab: "Budi Santoso",
  },
];

const DEFAULT_STORAGE_FORM: Omit<StorageItem, "no"> = {
  namaGudang: "Gudang Cadangan B",
  area: "Area Selatan",
  kategori: "Pakan",
  kapasitasKg: 500,
  terpakaiKg: 120,
  status: "Tersedia",
  penanggungJawab: "Rina Kusuma",
};

export default function StoragePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKategori, setSelectedKategori] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [savedFilter, setSavedFilter] = useState("");
  const [extraFilterOpen, setExtraFilterOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState("");

  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState<StorageItem[]>(INITIAL_STORAGE);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<Omit<StorageItem, "no">>(
    DEFAULT_STORAGE_FORM
  );
  const [editingNo, setEditingNo] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<StorageItem | null>(null);

  const loadStorage = useCallback(async () => {
    try {
      const data = await storageApi.list();
      if (Array.isArray(data)) {
        setRows(data);
      }
    } catch {
      // fallback lokal
    }
  }, []);

  useEffect(() => {
    void loadStorage();
  }, [loadStorage]);

  const kategoriOptions = Array.from(
    new Set(["Pakan", "Hijauan", "Kesehatan", ...rows.map((r) => r.kategori)])
  ).filter(Boolean);

  const areaOptions = Array.from(new Set(rows.map((r) => r.area))).filter(
    Boolean
  );

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.namaGudang} ${r.area} ${r.kategori} ${r.status} ${r.penanggungJawab}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesKategori = selectedKategori
        ? r.kategori === selectedKategori
        : true;
      const matchesArea = selectedArea ? r.area === selectedArea : true;
      const utilPct =
        r.kapasitasKg > 0 ? (r.terpakaiKg / r.kapasitasKg) * 100 : 0;
      const matchesSaved =
        savedFilter === "hampir_penuh"
          ? utilPct >= 75 || r.status === "Hampir Penuh"
          : savedFilter === "tersedia"
            ? r.status === "Tersedia"
            : true;
      return matchesQuery && matchesKategori && matchesArea && matchesSaved;
    })
    .sort((a, b) =>
      sortAsc
        ? a.namaGudang.localeCompare(b.namaGudang)
        : b.namaGudang.localeCompare(a.namaGudang)
    );

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedRows = filtered.slice(startIdx, startIdx + rowsPerPage);
  const rangeLabel =
    filtered.length === 0
      ? "0 of 0"
      : `${startIdx + 1}-${Math.min(startIdx + rowsPerPage, filtered.length)} of ${filtered.length}`;

  const totalCap = rows.reduce((acc, r) => acc + r.kapasitasKg, 0);
  const totalUsed = rows.reduce((acc, r) => acc + r.terpakaiKg, 0);
  const overallPct = totalCap > 0 ? Math.round((totalUsed / totalCap) * 100) : 0;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextNo = rows.reduce((max, r) => Math.max(max, r.no), 0) + 1;
    const payload: StorageItem = { no: nextNo, ...newForm };
    try {
      const created = await storageApi.create(payload);
      setRows((prev) => [...prev, created ?? payload]);
      setFeedback(`Gudang ${payload.namaGudang} berhasil ditambahkan.`);
    } catch {
      setRows((prev) => [...prev, payload]);
      setFeedback(`Gudang ${payload.namaGudang} ditambahkan (lokal).`);
    }
    setShowAddForm(false);
    setNewForm(DEFAULT_STORAGE_FORM);
  };

  const handleSaveEdit = async () => {
    if (!editDraft || editingNo === null) return;
    try {
      const updated = await storageApi.update(editingNo, editDraft);
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? (updated ?? editDraft) : r))
      );
      setFeedback(`Data ${editDraft.namaGudang} berhasil diperbarui.`);
    } catch {
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? editDraft : r))
      );
      setFeedback(`Data ${editDraft.namaGudang} diperbarui (lokal).`);
    }
    setEditingNo(null);
    setEditDraft(null);
  };

  const handleDelete = async (row: StorageItem) => {
    try {
      await storageApi.remove(row.no);
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Gudang ${row.namaGudang} berhasil dihapus.`);
    } catch {
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Gudang ${row.namaGudang} dihapus (lokal).`);
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      "data-storage.csv",
      [
        { key: "no", label: "No" },
        { key: "namaGudang", label: "Nama Gudang" },
        { key: "area", label: "Area" },
        { key: "kategori", label: "Kategori" },
        { key: "kapasitasKg", label: "Kapasitas (kg)" },
        { key: "terpakaiKg", label: "Terpakai (kg)" },
        { key: "penanggungJawab", label: "Penanggung Jawab" },
        { key: "status", label: "Status" },
      ],
      filtered
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedKategori("");
    setSavedFilter("");
    setSelectedArea("");
    setCurrentPage(1);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: "Inventory", href: "/inventory/incoming" },
        { label: "Storage" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <InventoryToolbar
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          filterLabel="Kategori"
          filterOptions={kategoriOptions}
          selectedFilter={selectedKategori}
          onFilterChange={(val) => {
            setSelectedKategori(val);
            setCurrentPage(1);
          }}
          sortAsc={sortAsc}
          onToggleSort={() => setSortAsc((p) => !p)}
          savedFilters={[
            { label: "Hampir Penuh (≥75%)", value: "hampir_penuh" },
            { label: "Status Tersedia", value: "tersedia" },
          ]}
          selectedSavedFilter={savedFilter}
          onSavedFilterChange={(val) => {
            setSavedFilter(val);
            setCurrentPage(1);
          }}
          extraFilterOpen={extraFilterOpen}
          onToggleExtraFilter={() => setExtraFilterOpen((p) => !p)}
          hasActiveExtraFilter={Boolean(selectedArea || savedFilter)}
        />

        {extraFilterOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] font-medium text-[#52525c]">
                Filter Lanjutan:
              </span>
              <select
                value={selectedArea}
                onChange={(e) => {
                  setSelectedArea(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-1.5 text-[13px] text-[#09090b] focus:outline-none"
              >
                <option value="">Semua Area</option>
                {areaOptions.map((a) => (
                  <option key={a} value={a}>
                    {a}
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

        {/* Ringkasan Kapasitas Penyimpanan (Monokrom sesuai Dashboard) */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[14px] font-medium text-[#71717b]">
              Total Lokasi Gudang
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {rows.length} Unit
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[14px] font-medium text-[#71717b]">
              Kapasitas Terpakai
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {totalUsed.toLocaleString("id-ID")} /{" "}
              {totalCap.toLocaleString("id-ID")} kg
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <p className="text-[14px] font-medium text-[#71717b]">
              Utilisasi Ruang
            </p>
            <p className="mt-1 text-[28px] font-semibold text-[#09090b]">
              {overallPct}%
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e4e4e7]">
              <div
                style={{ width: `${Math.min(100, overallPct)}%` }}
                className="h-full rounded-full bg-[#9f9fa9]"
              />
            </div>
          </div>
        </section>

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
            onClick={() => setShowAddForm((p) => !p)}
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
            className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#d4d4d8] bg-[#f8fafc] p-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            <input
              type="text"
              required
              value={newForm.namaGudang}
              onChange={(e) =>
                setNewForm({ ...newForm, namaGudang: e.target.value })
              }
              placeholder="Nama Gudang"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <input
              type="text"
              required
              value={newForm.area}
              onChange={(e) => setNewForm({ ...newForm, area: e.target.value })}
              placeholder="Area / Lokasi"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <input
              type="text"
              required
              value={newForm.kategori}
              onChange={(e) =>
                setNewForm({ ...newForm, kategori: e.target.value })
              }
              placeholder="Kategori"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <input
              type="number"
              required
              min={1}
              value={newForm.kapasitasKg}
              onChange={(e) =>
                setNewForm({
                  ...newForm,
                  kapasitasKg: Number(e.target.value) || 0,
                })
              }
              placeholder="Kapasitas (kg)"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <input
              type="number"
              required
              min={0}
              value={newForm.terpakaiKg}
              onChange={(e) =>
                setNewForm({
                  ...newForm,
                  terpakaiKg: Number(e.target.value) || 0,
                })
              }
              placeholder="Terpakai (kg)"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <input
              type="text"
              required
              value={newForm.penanggungJawab}
              onChange={(e) =>
                setNewForm({ ...newForm, penanggungJawab: e.target.value })
              }
              placeholder="Penanggung Jawab"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <select
              value={newForm.status}
              onChange={(e) =>
                setNewForm({ ...newForm, status: e.target.value })
              }
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            >
              <option value="Tersedia">Tersedia</option>
              <option value="Hampir Penuh">Hampir Penuh</option>
              <option value="Penuh">Penuh</option>
            </select>
            <button
              type="submit"
              className="rounded-[8px] bg-[#09090b] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#27272a]"
            >
              Simpan
            </button>
          </form>
        )}

        <section className="flex flex-col gap-3">
          <h1 className="text-[18px] font-semibold text-[#09090b]">Storage</h1>

          <div className="flex min-h-[420px] flex-col justify-between rounded-[12px] bg-[#e4e4e7] p-6">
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
                <table className="w-full min-w-[780px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-3 pr-4">No</th>
                      <th className="pb-3 pr-4">Nama Gudang</th>
                      <th className="pb-3 pr-4">Area</th>
                      <th className="pb-3 pr-4">Kategori</th>
                      <th className="pb-3 pr-4">Kapasitas (kg)</th>
                      <th className="pb-3 pr-4">Terpakai (kg)</th>
                      <th className="pb-3 pr-4">Penanggung Jawab</th>
                      <th className="pb-3 pr-4">Status</th>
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
                                value={editDraft.namaGudang}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    namaGudang: e.target.value,
                                  })
                                }
                                className="w-40 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.namaGudang
                            )}
                          </td>
                          <td className="py-2.5 pr-4">{row.area}</td>
                          <td className="py-2.5 pr-4">{row.kategori}</td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editDraft.kapasitasKg}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    kapasitasKg: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.kapasitasKg
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editDraft.terpakaiKg}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    terpakaiKg: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.terpakaiKg
                            )}
                          </td>
                          <td className="py-2.5 pr-4">{row.penanggungJawab}</td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <select
                                value={editDraft.status}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    status: e.target.value,
                                  })
                                }
                                className="rounded bg-white px-2 py-1 text-[14px]"
                              >
                                <option value="Tersedia">Tersedia</option>
                                <option value="Hampir Penuh">Hampir Penuh</option>
                                <option value="Penuh">Penuh</option>
                              </select>
                            ) : (
                              <span className="inline-block rounded-full bg-[#d4d4d8] px-2.5 py-0.5 text-[14px] font-medium text-[#09090b]">
                                {row.status}
                              </span>
                            )}
                          </td>
                          {mode === "edit" && (
                            <td className="py-2.5">
                              <div className="flex items-center gap-2">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => void handleSaveEdit()}
                                      className="rounded bg-[#09090b] px-2.5 py-1 text-[12px] font-medium text-white"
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
                                      onClick={() => {
                                        setEditingNo(row.no);
                                        setEditDraft({ ...row });
                                      }}
                                      className="rounded bg-[#d4d4d8] px-2.5 py-1 text-[12px] font-medium text-[#09090b]"
                                    >
                                      Ubah
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void handleDelete(row)}
                                      className="rounded bg-[#27272a] px-2.5 py-1 text-[12px] font-medium text-white"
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
