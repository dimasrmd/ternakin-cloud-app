import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import { exportRowsToCsv, kandangApi, type KandangItem } from "@/lib/api";

const INITIAL_KANDANG: KandangItem[] = [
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

function createDefaultKandang(nextNo: number): Omit<KandangItem, "no"> {
  return {
    nama: `Kandang Selatan ${nextNo}`,
    lokasi: "Area Selatan",
    jenis: "Kambing",
    kapasitas: 25,
    status: "Aktif",
  };
}

export default function KandangPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJenis, setSelectedJenis] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [savedFilter, setSavedFilter] = useState("");
  const [extraFilterOpen, setExtraFilterOpen] = useState(false);
  const [selectedLokasi, setSelectedLokasi] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState<KandangItem[]>(INITIAL_KANDANG);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<Omit<KandangItem, "no">>(() =>
    createDefaultKandang(INITIAL_KANDANG.length + 1)
  );
  const [editingNo, setEditingNo] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<KandangItem | null>(null);

  const loadKandang = useCallback(async () => {
    try {
      const data = await kandangApi.list();
      if (Array.isArray(data)) {
        setRows(data);
      }
    } catch {
      // fallback data lokal
    }
  }, []);

  useEffect(() => {
    void loadKandang();
  }, [loadKandang]);

  const jenisOptions = Array.from(
    new Set(["Sapi", "Ayam", "Kambing", ...rows.map((r) => r.jenis)])
  ).filter(Boolean);

  const lokasiOptions = Array.from(
    new Set(rows.map((r) => r.lokasi))
  ).filter(Boolean);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.nama} ${r.lokasi} ${r.jenis} ${r.status}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesJenis = selectedJenis ? r.jenis === selectedJenis : true;
      const matchesLokasi = selectedLokasi ? r.lokasi === selectedLokasi : true;
      const matchesStatus = selectedStatus ? r.status === selectedStatus : true;
      const matchesSaved =
        savedFilter === "aktif"
          ? r.status === "Aktif"
          : savedFilter === "kapasitas_besar"
            ? r.kapasitas >= 20
            : savedFilter === "area_utara"
              ? r.lokasi.toLowerCase().includes("utara")
              : true;
      return (
        matchesQuery &&
        matchesJenis &&
        matchesLokasi &&
        matchesStatus &&
        matchesSaved
      );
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

  const handleOpenAddForm = () => {
    const nextNo = rows.reduce((max, r) => Math.max(max, r.no), 0) + 1;
    setNewForm(createDefaultKandang(nextNo));
    setShowAddForm((prev) => !prev);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextNo = rows.reduce((max, r) => Math.max(max, r.no), 0) + 1;
    const payload: KandangItem = { no: nextNo, ...newForm };

    try {
      const created = await kandangApi.create(payload);
      setRows((prev) => [...prev, created ?? payload]);
      setFeedback(`Data kandang ${payload.nama} berhasil ditambahkan.`);
    } catch {
      setRows((prev) => [...prev, payload]);
      setFeedback(`Data kandang ${payload.nama} ditambahkan (lokal).`);
    }
    setShowAddForm(false);
  };

  const handleStartEdit = (row: KandangItem) => {
    setEditingNo(row.no);
    setEditDraft({ ...row });
  };

  const handleSaveEdit = async () => {
    if (!editDraft || editingNo === null) return;
    try {
      const updated = await kandangApi.update(editingNo, editDraft);
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? (updated ?? editDraft) : r))
      );
      setFeedback(`Data kandang ${editDraft.nama} berhasil diperbarui.`);
    } catch {
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? editDraft : r))
      );
      setFeedback(`Data kandang ${editDraft.nama} diperbarui (lokal).`);
    }
    setEditingNo(null);
    setEditDraft(null);
  };

  const handleDelete = async (row: KandangItem) => {
    try {
      await kandangApi.remove(row.no);
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data kandang ${row.nama} berhasil dihapus.`);
    } catch {
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data kandang ${row.nama} dihapus (lokal).`);
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      "data-kandang.csv",
      [
        { key: "no", label: "No" },
        { key: "nama", label: "Nama" },
        { key: "lokasi", label: "Lokasi" },
        { key: "jenis", label: "Jenis" },
        { key: "kapasitas", label: "Kapasitas" },
        { key: "status", label: "Status" },
      ],
      filtered
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedJenis("");
    setSavedFilter("");
    setSelectedLokasi("");
    setSelectedStatus("");
    setCurrentPage(1);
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
            { label: "Kandang Aktif", value: "aktif" },
            { label: "Kapasitas ≥ 20", value: "kapasitas_besar" },
            { label: "Area Utara", value: "area_utara" },
          ]}
          selectedSavedFilter={savedFilter}
          onSavedFilterChange={(val) => {
            setSavedFilter(val);
            setCurrentPage(1);
          }}
          extraFilterOpen={extraFilterOpen}
          onToggleExtraFilter={() => setExtraFilterOpen((p) => !p)}
          hasActiveExtraFilter={Boolean(
            selectedLokasi || selectedStatus || savedFilter
          )}
        />

        {extraFilterOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] font-medium text-[#52525c]">
                Filter Lanjutan:
              </span>
              <select
                value={selectedLokasi}
                onChange={(e) => {
                  setSelectedLokasi(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-1.5 text-[13px] text-[#09090b] focus:outline-none"
              >
                <option value="">Semua Lokasi</option>
                {lokasiOptions.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-1.5 text-[13px] text-[#09090b] focus:outline-none"
              >
                <option value="">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Perawatan">Perawatan</option>
                <option value="Nonaktif">Nonaktif</option>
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
            onClick={handleOpenAddForm}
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
            className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#d4d4d8] bg-[#f8fafc] p-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            <input
              type="text"
              required
              value={newForm.nama}
              onChange={(e) => setNewForm({ ...newForm, nama: e.target.value })}
              placeholder="Nama Kandang"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.lokasi}
              onChange={(e) =>
                setNewForm({ ...newForm, lokasi: e.target.value })
              }
              placeholder="Lokasi"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.jenis}
              onChange={(e) =>
                setNewForm({ ...newForm, jenis: e.target.value })
              }
              placeholder="Jenis Hewan"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="number"
              required
              min={1}
              value={newForm.kapasitas}
              onChange={(e) =>
                setNewForm({
                  ...newForm,
                  kapasitas: Number(e.target.value) || 0,
                })
              }
              placeholder="Kapasitas"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <select
              value={newForm.status}
              onChange={(e) =>
                setNewForm({ ...newForm, status: e.target.value })
              }
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            >
              <option value="Aktif">Aktif</option>
              <option value="Perawatan">Perawatan</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
            <button
              type="submit"
              className="rounded-[8px] bg-[#09090b] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#27272a]"
            >
              Simpan
            </button>
          </form>
        )}

        <section className="flex flex-col gap-3">
          <h1 className="text-[18px] font-semibold text-[#09090b]">Kandang</h1>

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
                <table className="w-full min-w-[640px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-3 pr-4">No</th>
                      <th className="pb-3 pr-4">Nama</th>
                      <th className="pb-3 pr-4">Lokasi</th>
                      <th className="pb-3 pr-4">Jenis</th>
                      <th className="pb-3 pr-4">Kapasitas</th>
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
                                value={editDraft.nama}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    nama: e.target.value,
                                  })
                                }
                                className="w-36 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.nama
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.lokasi}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    lokasi: e.target.value,
                                  })
                                }
                                className="w-28 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.lokasi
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
                                value={editDraft.kapasitas}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    kapasitas: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-20 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.kapasitas
                            )}
                          </td>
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
                                <option value="Aktif">Aktif</option>
                                <option value="Perawatan">Perawatan</option>
                                <option value="Nonaktif">Nonaktif</option>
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
