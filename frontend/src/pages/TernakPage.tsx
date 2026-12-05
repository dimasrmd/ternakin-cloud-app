import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import { exportRowsToCsv, ternakApi, type TernakItem } from "@/lib/api";

const INITIAL_TERNAK: TernakItem[] = [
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

function createDefaultForm(nextNo: number): Omit<TernakItem, "no"> {
  return {
    kode: `TRK${String(nextNo).padStart(3, "0")}`,
    jenis: "Sapi",
    ras: "Limousin",
    gender: "Betina",
    umur: "1 Tahun",
    tanggalLahir: "01/05/2025",
    berat: "210",
    status: "Sehat",
    kandang: "2",
  };
}

export default function TernakPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRas, setSelectedRas] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [savedFilter, setSavedFilter] = useState("");
  const [extraFilterOpen, setExtraFilterOpen] = useState(false);
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState<TernakItem[]>(INITIAL_TERNAK);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<Omit<TernakItem, "no">>(() =>
    createDefaultForm(INITIAL_TERNAK.length + 1)
  );
  const [editingNo, setEditingNo] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<TernakItem | null>(null);

  const loadTernak = useCallback(async () => {
    try {
      const data = await ternakApi.list();
      if (Array.isArray(data)) {
        setRows(data);
      }
    } catch {
      // fallback data lokal
    }
  }, []);

  useEffect(() => {
    void loadTernak();
  }, [loadTernak]);

  const rasOptions = Array.from(
    new Set(["Limousin", "Belgia", "Alpaccian", ...rows.map((r) => r.ras)])
  ).filter(Boolean);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.kode} ${r.jenis} ${r.ras} ${r.status} ${r.kandang}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesRas = selectedRas ? r.ras === selectedRas : true;
      const matchesGender = selectedGender ? r.gender === selectedGender : true;
      const matchesStatus = selectedStatus ? r.status === selectedStatus : true;
      const matchesSaved =
        savedFilter === "sapi"
          ? r.jenis.toLowerCase() === "sapi"
          : savedFilter === "kambing"
            ? r.jenis.toLowerCase() === "kambing"
            : savedFilter === "berat_besar"
              ? parseFloat(r.berat) >= 100
              : true;
      return (
        matchesQuery &&
        matchesRas &&
        matchesGender &&
        matchesStatus &&
        matchesSaved
      );
    })
    .sort((a, b) =>
      sortAsc ? a.kode.localeCompare(b.kode) : b.kode.localeCompare(a.kode)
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
    setNewForm(createDefaultForm(nextNo));
    setShowAddForm((prev) => !prev);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextNo = rows.reduce((max, r) => Math.max(max, r.no), 0) + 1;
    const payload: TernakItem = { no: nextNo, ...newForm };

    try {
      const created = await ternakApi.create(payload);
      setRows((prev) => [...prev, created ?? payload]);
      setFeedback(`Data ternak ${payload.kode} berhasil ditambahkan.`);
    } catch {
      setRows((prev) => [...prev, payload]);
      setFeedback(`Data ternak ${payload.kode} ditambahkan (lokal).`);
    }
    setShowAddForm(false);
  };

  const handleStartEdit = (row: TernakItem) => {
    setEditingNo(row.no);
    setEditDraft({ ...row });
  };

  const handleSaveEdit = async () => {
    if (!editDraft || editingNo === null) return;
    try {
      const updated = await ternakApi.update(editingNo, editDraft);
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? (updated ?? editDraft) : r))
      );
      setFeedback(`Data ternak ${editDraft.kode} berhasil diperbarui.`);
    } catch {
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? editDraft : r))
      );
      setFeedback(`Data ternak ${editDraft.kode} diperbarui (lokal).`);
    }
    setEditingNo(null);
    setEditDraft(null);
  };

  const handleDelete = async (row: TernakItem) => {
    try {
      await ternakApi.remove(row.no);
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data ternak ${row.kode} berhasil dihapus.`);
    } catch {
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data ternak ${row.kode} dihapus (lokal).`);
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      "data-ternak.csv",
      [
        { key: "no", label: "No" },
        { key: "kode", label: "Kode Ternak" },
        { key: "jenis", label: "Jenis Ternak" },
        { key: "ras", label: "Ras" },
        { key: "gender", label: "Gender" },
        { key: "umur", label: "Umur" },
        { key: "tanggalLahir", label: "Tanggal Lahir" },
        { key: "berat", label: "Berat (kg)" },
        { key: "status", label: "Status" },
        { key: "kandang", label: "Kandang" },
      ],
      filtered
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedRas("");
    setSavedFilter("");
    setSelectedGender("");
    setSelectedStatus("");
    setCurrentPage(1);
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
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          filterLabel="Ras"
          filterOptions={rasOptions}
          selectedFilter={selectedRas}
          onFilterChange={(val) => {
            setSelectedRas(val);
            setCurrentPage(1);
          }}
          sortAsc={sortAsc}
          onToggleSort={() => setSortAsc((p) => !p)}
          savedFilters={[
            { label: "Hanya Sapi", value: "sapi" },
            { label: "Hanya Kambing", value: "kambing" },
            { label: "Berat ≥ 100 kg", value: "berat_besar" },
          ]}
          selectedSavedFilter={savedFilter}
          onSavedFilterChange={(val) => {
            setSavedFilter(val);
            setCurrentPage(1);
          }}
          extraFilterOpen={extraFilterOpen}
          onToggleExtraFilter={() => setExtraFilterOpen((p) => !p)}
          hasActiveExtraFilter={Boolean(
            selectedGender || selectedStatus || savedFilter
          )}
        />

        {extraFilterOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] font-medium text-[#52525c]">
                Filter Lanjutan:
              </span>
              <select
                value={selectedGender}
                onChange={(e) => {
                  setSelectedGender(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-1.5 text-[13px] text-[#09090b] focus:outline-none"
              >
                <option value="">Semua Gender</option>
                <option value="Jantan">Jantan</option>
                <option value="Betina">Betina</option>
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
                <option value="Sehat">Sehat</option>
                <option value="Pemantauan">Pemantauan</option>
                <option value="Sakit">Sakit</option>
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
            className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#d4d4d8] bg-[#f8fafc] p-4 sm:grid-cols-3 lg:grid-cols-5"
          >
            <input
              type="text"
              required
              value={newForm.kode}
              onChange={(e) => setNewForm({ ...newForm, kode: e.target.value })}
              placeholder="Kode Ternak"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.jenis}
              onChange={(e) =>
                setNewForm({ ...newForm, jenis: e.target.value })
              }
              placeholder="Jenis Ternak"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.ras}
              onChange={(e) => setNewForm({ ...newForm, ras: e.target.value })}
              placeholder="Ras"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <select
              value={newForm.gender}
              onChange={(e) =>
                setNewForm({ ...newForm, gender: e.target.value })
              }
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            >
              <option value="Jantan">Jantan</option>
              <option value="Betina">Betina</option>
            </select>
            <input
              type="text"
              required
              value={newForm.umur}
              onChange={(e) => setNewForm({ ...newForm, umur: e.target.value })}
              placeholder="Umur (cth: 2 Tahun)"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.tanggalLahir}
              onChange={(e) =>
                setNewForm({ ...newForm, tanggalLahir: e.target.value })
              }
              placeholder="Tanggal Lahir (DD/MM/YYYY)"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.berat}
              onChange={(e) =>
                setNewForm({ ...newForm, berat: e.target.value })
              }
              placeholder="Berat (kg)"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.status}
              onChange={(e) =>
                setNewForm({ ...newForm, status: e.target.value })
              }
              placeholder="Status"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none focus:ring-1 focus:ring-[#71717b]"
            />
            <input
              type="text"
              required
              value={newForm.kandang}
              onChange={(e) =>
                setNewForm({ ...newForm, kandang: e.target.value })
              }
              placeholder="Kandang"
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
          <h1 className="text-[18px] font-semibold text-[#09090b]">Ternak</h1>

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
                      <th className="pb-3 pr-4">Kandang</th>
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
                                value={editDraft.kode}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    kode: e.target.value,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.kode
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
                                type="text"
                                value={editDraft.ras}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    ras: e.target.value,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.ras
                            )}
                          </td>
                          <td className="py-2.5 pr-4">{row.gender}</td>
                          <td className="py-2.5 pr-4">{row.umur}</td>
                          <td className="py-2.5 pr-4">{row.tanggalLahir}</td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.berat}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    berat: e.target.value,
                                  })
                                }
                                className="w-20 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.berat
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.status}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    status: e.target.value,
                                  })
                                }
                                className="w-24 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              <span className="inline-block rounded-full bg-[#d4d4d8] px-2.5 py-0.5 text-[14px] font-medium text-[#09090b]">
                                {row.status}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.kandang}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    kandang: e.target.value,
                                  })
                                }
                                className="w-16 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.kandang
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
