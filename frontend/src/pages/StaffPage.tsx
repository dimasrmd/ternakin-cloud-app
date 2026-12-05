import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import { exportRowsToCsv, staffApi, type StaffItem } from "@/lib/api";

const INITIAL_STAFF: StaffItem[] = [
  {
    no: 1,
    nama: "Borjuis Botatuli",
    email: "hello@gmail.com",
    role: "Inventory Manager",
    area: "Area Utara",
    status: "Aktif",
  },
  {
    no: 2,
    nama: "Rina Kusuma",
    email: "rina@ternakin.id",
    role: "Warehouse Staff",
    area: "Area Selatan",
    status: "Aktif",
  },
  {
    no: 3,
    nama: "Budi Santoso",
    email: "budi@ternakin.id",
    role: "System Administrator",
    area: "Kantor Utama",
    status: "Aktif",
  },
];

const DEFAULT_STAFF_FORM: Omit<StaffItem, "no"> = {
  nama: "",
  email: "",
  role: "Warehouse Staff",
  area: "Area Utara",
  status: "Aktif",
};

export default function StaffPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [savedFilter, setSavedFilter] = useState("");
  const [extraFilterOpen, setExtraFilterOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");

  const [mode, setMode] = useState<"viewing" | "edit">("viewing");
  const [rows, setRows] = useState<StaffItem[]>(INITIAL_STAFF);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<Omit<StaffItem, "no">>(
    DEFAULT_STAFF_FORM
  );
  const [editingNo, setEditingNo] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<StaffItem | null>(null);

  const loadStaff = useCallback(async () => {
    try {
      const data = await staffApi.list();
      if (Array.isArray(data)) {
        setRows(data);
      }
    } catch {
      // fallback lokal
    }
  }, []);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const roleOptions = Array.from(
    new Set([
      "Inventory Manager",
      "Warehouse Staff",
      "System Administrator",
      ...rows.map((r) => r.role),
    ])
  ).filter(Boolean);

  const filtered = rows
    .filter((r) => {
      const matchesQuery =
        `${r.nama} ${r.email} ${r.role} ${r.area} ${r.status}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      const matchesRole = selectedRole ? r.role === selectedRole : true;
      const matchesStatus = selectedStatus ? r.status === selectedStatus : true;
      const matchesSaved =
        savedFilter === "aktif"
          ? r.status === "Aktif"
          : savedFilter === "warehouse"
            ? r.role === "Warehouse Staff"
            : true;
      return matchesQuery && matchesRole && matchesStatus && matchesSaved;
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
    const payload: StaffItem = { no: nextNo, ...newForm };
    try {
      const created = await staffApi.create(payload);
      setRows((prev) => [...prev, created ?? payload]);
      setFeedback(`Data staff ${payload.nama} berhasil ditambahkan.`);
    } catch {
      setRows((prev) => [...prev, payload]);
      setFeedback(`Data staff ${payload.nama} ditambahkan (lokal).`);
    }
    setShowAddForm(false);
    setNewForm(DEFAULT_STAFF_FORM);
  };

  const handleSaveEdit = async () => {
    if (!editDraft || editingNo === null) return;
    try {
      const updated = await staffApi.update(editingNo, editDraft);
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? (updated ?? editDraft) : r))
      );
      setFeedback(`Data staff ${editDraft.nama} berhasil diperbarui.`);
    } catch {
      setRows((prev) =>
        prev.map((r) => (r.no === editingNo ? editDraft : r))
      );
      setFeedback(`Data staff ${editDraft.nama} diperbarui (lokal).`);
    }
    setEditingNo(null);
    setEditDraft(null);
  };

  const handleDelete = async (row: StaffItem) => {
    try {
      await staffApi.remove(row.no);
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data staff ${row.nama} berhasil dihapus.`);
    } catch {
      setRows((prev) => prev.filter((r) => r.no !== row.no));
      setFeedback(`Data staff ${row.nama} dihapus (lokal).`);
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      "data-staff.csv",
      [
        { key: "no", label: "No" },
        { key: "nama", label: "Nama" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role" },
        { key: "area", label: "Area" },
        { key: "status", label: "Status" },
      ],
      filtered
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedRole("");
    setSavedFilter("");
    setSelectedStatus("");
    setCurrentPage(1);
  };

  return (
    <AppShell breadcrumbs={[{ label: "Staff" }]}>
      <div className="flex flex-col gap-5">
        <InventoryToolbar
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          filterLabel="Role"
          filterOptions={roleOptions}
          selectedFilter={selectedRole}
          onFilterChange={(val) => {
            setSelectedRole(val);
            setCurrentPage(1);
          }}
          sortAsc={sortAsc}
          onToggleSort={() => setSortAsc((p) => !p)}
          savedFilters={[
            { label: "Staff Aktif", value: "aktif" },
            { label: "Warehouse Staff", value: "warehouse" },
          ]}
          selectedSavedFilter={savedFilter}
          onSavedFilterChange={(val) => {
            setSavedFilter(val);
            setCurrentPage(1);
          }}
          extraFilterOpen={extraFilterOpen}
          onToggleExtraFilter={() => setExtraFilterOpen((p) => !p)}
          hasActiveExtraFilter={Boolean(selectedStatus || savedFilter)}
        />

        {extraFilterOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] font-medium text-[#52525c]">
                Filter Lanjutan:
              </span>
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
            className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#d4d4d8] bg-[#f8fafc] p-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            <input
              type="text"
              required
              value={newForm.nama}
              onChange={(e) => setNewForm({ ...newForm, nama: e.target.value })}
              placeholder="Nama Lengkap"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <input
              type="email"
              required
              value={newForm.email}
              onChange={(e) =>
                setNewForm({ ...newForm, email: e.target.value })
              }
              placeholder="Email"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <select
              value={newForm.role}
              onChange={(e) => setNewForm({ ...newForm, role: e.target.value })}
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            >
              <option value="Inventory Manager">Inventory Manager</option>
              <option value="Warehouse Staff">Warehouse Staff</option>
              <option value="System Administrator">System Administrator</option>
            </select>
            <input
              type="text"
              required
              value={newForm.area}
              onChange={(e) => setNewForm({ ...newForm, area: e.target.value })}
              placeholder="Area Tugas"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            />
            <select
              value={newForm.status}
              onChange={(e) =>
                setNewForm({ ...newForm, status: e.target.value })
              }
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b]"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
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
          <h1 className="text-[18px] font-semibold text-[#09090b]">Staff</h1>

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
                <table className="w-full min-w-[700px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-3 pr-4">No</th>
                      <th className="pb-3 pr-4">Nama</th>
                      <th className="pb-3 pr-4">Email</th>
                      <th className="pb-3 pr-4">Role</th>
                      <th className="pb-3 pr-4">Area</th>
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
                          <td className="py-2.5 pr-4">{row.email}</td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <select
                                value={editDraft.role}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    role: e.target.value,
                                  })
                                }
                                className="rounded bg-white px-2 py-1 text-[14px]"
                              >
                                <option value="Inventory Manager">
                                  Inventory Manager
                                </option>
                                <option value="Warehouse Staff">
                                  Warehouse Staff
                                </option>
                                <option value="System Administrator">
                                  System Administrator
                                </option>
                              </select>
                            ) : (
                              row.role
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDraft.area}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    area: e.target.value,
                                  })
                                }
                                className="w-28 rounded bg-white px-2 py-1 text-[14px]"
                              />
                            ) : (
                              row.area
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
