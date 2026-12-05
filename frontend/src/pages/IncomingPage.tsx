import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import {
  exportRowsToCsv,
  incomingApi,
  type IncomingReceiveItem,
  type IncomingTagItem,
} from "@/lib/api";

const INITIAL_ITEMS_TO_RECEIVE: IncomingReceiveItem[] = [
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
  {
    id: 2,
    orderNo: "67679",
    type: "Restock",
    orderDate: "16/11/2026",
    estDelivery: "18/11/2026",
    dueDate: "19/11/2026",
    status: "Sending",
    weight: "5kg",
    vendor: "Jamrud",
    qty: 25,
  },
  {
    id: 3,
    orderNo: "67680",
    type: "One-Time",
    orderDate: "17/11/2026",
    estDelivery: "20/11/2026",
    dueDate: "22/11/2026",
    status: "Pending",
    weight: "10kg",
    vendor: "Hengki",
    qty: 15,
  },
];

const INITIAL_TAG_ITEMS: IncomingTagItem[] = [
  {
    id: 1,
    tags: 2,
    orderNo: "67678",
    productCode: "TS-PM0",
    description: "Dedak Ayam",
    width: "200cm",
    length: "-",
    pcs: "6pcs",
    weight: "5kg",
    totalUnitCost: "Rp 20.000/pcs",
  },
  {
    id: 2,
    tags: 3,
    orderNo: "67679",
    productCode: "TS-KS1",
    description: "Konsentrat Sapi",
    width: "180cm",
    length: "-",
    pcs: "10pcs",
    weight: "5kg",
    totalUnitCost: "Rp 30.000/pcs",
  },
  {
    id: 3,
    tags: 1,
    orderNo: "67680",
    productCode: "TS-JR2",
    description: "Jerami Kering",
    width: "220cm",
    length: "-",
    pcs: "5pcs",
    weight: "10kg",
    totalUnitCost: "Rp 15.000/pcs",
  },
];

export default function IncomingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [savedFilter, setSavedFilter] = useState("");
  const [extraFilterOpen, setExtraFilterOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState("");

  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [receiveItems, setReceiveItems] = useState<IncomingReceiveItem[]>(
    INITIAL_ITEMS_TO_RECEIVE
  );
  const [tagItems, setTagItems] =
    useState<IncomingTagItem[]>(INITIAL_TAG_ITEMS);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Step 2: Form konfirmasi penerimaan barang ke inventaris
  const [selectedOrderNo, setSelectedOrderNo] = useState("67678");
  const [targetInventory, setTargetInventory] = useState<"pakan" | "ternak">(
    "pakan"
  );
  const [itemName, setItemName] = useState("Dedak Ayam");
  const [qtyReceived, setQtyReceived] = useState(20);
  const [itemJenis, setItemJenis] = useState("Konsentrat");
  const [itemExp, setItemExp] = useState("30/12/2026");
  const [itemHarga, setItemHarga] = useState("Rp 5000");

  const loadIncoming = useCallback(async () => {
    try {
      const data = await incomingApi.list();
      if (data?.itemsToReceive && Array.isArray(data.itemsToReceive)) {
        setReceiveItems(data.itemsToReceive);
      }
      if (data?.tagItems && Array.isArray(data.tagItems)) {
        setTagItems(data.tagItems);
      }
    } catch {
      // fallback data lokal
    }
  }, []);

  useEffect(() => {
    void loadIncoming();
  }, [loadIncoming]);

  const syncStep2FromOrder = (orderNo: string) => {
    setSelectedOrderNo(orderNo);
    const order = receiveItems.find((o) => o.orderNo === orderNo);
    const tag = tagItems.find((t) => t.orderNo === orderNo);
    if (tag) setItemName(tag.description);
    if (order) setQtyReceived(order.qty);
  };

  const handleTagChange = (id: number, value: string) => {
    const num = Math.max(0, Number(value) || 0);
    setTagItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, tags: num } : item))
    );
    void incomingApi.updateTag(id, num).catch(() => {});
  };

  const handleReceiveConfirm = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const order = receiveItems.find((o) => o.orderNo === selectedOrderNo);
    const vendor = order?.vendor || "Rico Lubis";

    try {
      const res = await incomingApi.receive({
        orderNo: selectedOrderNo,
        targetInventory,
        itemName,
        qty: qtyReceived,
        jenis: itemJenis,
        exp: itemExp,
        vendor,
        harga: itemHarga,
      });
      if (res?.incoming?.itemsToReceive) {
        setReceiveItems(res.incoming.itemsToReceive);
      } else {
        setReceiveItems((prev) =>
          prev.map((o) =>
            o.orderNo === selectedOrderNo ? { ...o, status: "Received" } : o
          )
        );
      }
      setFeedback(
        `Order #${selectedOrderNo} (${itemName}, ${qtyReceived}) berhasil diterima dan disimpan ke inventaris ${targetInventory === "pakan" ? "Pakan" : "Ternak"}.`
      );
    } catch {
      setReceiveItems((prev) =>
        prev.map((o) =>
          o.orderNo === selectedOrderNo ? { ...o, status: "Received" } : o
        )
      );
      setFeedback(
        `Order #${selectedOrderNo} ditandai sebagai Received (mode lokal).`
      );
    }
    setActiveStep(1);
  };

  const handleExportReport = () => {
    exportRowsToCsv(
      "incoming-report.csv",
      [
        { key: "orderNo", label: "Order #" },
        { key: "type", label: "Type" },
        { key: "orderDate", label: "Order Date" },
        { key: "estDelivery", label: "Estimated Delivery Date" },
        { key: "dueDate", label: "Due Date" },
        { key: "status", label: "Status" },
        { key: "weight", label: "Weight" },
        { key: "vendor", label: "Vendor" },
        { key: "qty", label: "Qty" },
      ],
      filteredReceive
    );
  };

  const vendorOptions = Array.from(
    new Set(receiveItems.map((r) => r.vendor))
  ).filter(Boolean);

  const sendingCount = receiveItems.filter(
    (item) => item.status === "Sending"
  ).length;

  const filteredReceive = receiveItems
    .filter((row) => {
      const matchesQuery = `${row.orderNo} ${row.vendor} ${row.type} ${row.status}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus
        ? row.status === selectedStatus
        : true;
      const matchesVendor = selectedVendor
        ? row.vendor === selectedVendor
        : true;
      const matchesSaved =
        savedFilter === "sending"
          ? row.status === "Sending"
          : savedFilter === "subscription"
            ? row.type === "Subscription"
            : savedFilter === "qty_large"
              ? row.qty >= 20
              : true;
      return matchesQuery && matchesStatus && matchesVendor && matchesSaved;
    })
    .sort((a, b) =>
      sortAsc
        ? a.orderNo.localeCompare(b.orderNo)
        : b.orderNo.localeCompare(a.orderNo)
    );

  const filteredTags = tagItems
    .filter((item) =>
      `${item.orderNo} ${item.productCode} ${item.description}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    )
    .sort((a, b) =>
      sortAsc
        ? a.orderNo.localeCompare(b.orderNo)
        : b.orderNo.localeCompare(a.orderNo)
    );

  const receiveRange =
    filteredReceive.length === 0
      ? "0 of 0"
      : `1-${Math.min(rowsPerPage, filteredReceive.length)} of ${filteredReceive.length}`;

  const tagRange =
    filteredTags.length === 0
      ? "0 of 0"
      : `1-${Math.min(rowsPerPage, filteredTags.length)} of ${filteredTags.length}`;

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedStatus("");
    setSavedFilter("");
    setSelectedVendor("");
  };

  const selectedOrderObj = receiveItems.find(
    (o) => o.orderNo === selectedOrderNo
  );

  return (
    <AppShell
      breadcrumbs={[
        { label: "Inventory", href: "/inventory/incoming" },
        { label: "Incoming" },
      ]}
    >
      <div className="flex flex-col gap-5">
        <InventoryToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterLabel="Status"
          filterOptions={["Sending", "Pending", "Received"]}
          selectedFilter={selectedStatus}
          onFilterChange={setSelectedStatus}
          sortAsc={sortAsc}
          onToggleSort={() => setSortAsc((prev) => !prev)}
          savedFilters={[
            { label: "Status Sending", value: "sending" },
            { label: "Tipe Subscription", value: "subscription" },
            { label: "Qty ≥ 20", value: "qty_large" },
          ]}
          selectedSavedFilter={savedFilter}
          onSavedFilterChange={setSavedFilter}
          extraFilterOpen={extraFilterOpen}
          onToggleExtraFilter={() => setExtraFilterOpen((p) => !p)}
          hasActiveExtraFilter={Boolean(selectedVendor || savedFilter)}
          incomingCount={sendingCount}
        />

        {extraFilterOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] font-medium text-[#52525c]">
                Filter Lanjutan:
              </span>
              <select
                value={selectedVendor}
                onChange={(e) => setSelectedVendor(e.target.value)}
                className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-1.5 text-[13px] text-[#09090b] focus:outline-none"
              >
                <option value="">Semua Vendor</option>
                {vendorOptions.map((v) => (
                  <option key={v} value={v}>
                    {v}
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

        {/* Stepper & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center rounded-[10px] bg-[#e4e4e7] p-0.5">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className={`flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                activeStep === 1
                  ? "bg-[#d4d4d8] text-[#09090b]"
                  : "text-[#71717b] hover:text-[#09090b]"
              }`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-[4px] text-[14px] font-medium text-black ${
                  activeStep === 1 ? "bg-white" : "bg-transparent"
                }`}
              >
                1
              </span>
              <span>Create Tags</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className={`flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                activeStep === 2
                  ? "bg-[#d4d4d8] text-[#09090b]"
                  : "text-[#71717b] hover:text-[#09090b]"
              }`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-[4px] text-[14px] font-medium text-black ${
                  activeStep === 2 ? "bg-white" : "bg-transparent"
                }`}
              >
                2
              </span>
              <span>Enter Inventory Details</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (activeStep === 1) {
                  syncStep2FromOrder(selectedOrderNo);
                  setActiveStep(2);
                } else {
                  void handleReceiveConfirm();
                }
              }}
              className="rounded-[8px] bg-[#9f9fa9] px-4 py-2 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#71717b] hover:text-white"
            >
              {activeStep === 1 ? "Continue" : "Konfirmasi Masuk"}
            </button>
            <button
              type="button"
              onClick={handleExportReport}
              className="rounded-[8px] bg-[#d4d4d8] px-4 py-2 text-[14px] font-medium text-[#71717b] transition-colors hover:bg-[#c4c4ca] hover:text-[#09090b]"
            >
              Item Reports
            </button>
          </div>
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

        {activeStep === 1 ? (
          <>
            {/* Section 1: Items to Receive */}
            <section className="flex flex-col gap-3">
              <h2 className="text-[18px] font-semibold text-[#09090b]">
                Items to Receive
              </h2>
              <div className="overflow-x-auto rounded-[12px] bg-[#e4e4e7] p-6">
                <table className="w-full min-w-[820px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-4 pr-6">Order #</th>
                      <th className="pb-4 pr-6">Type</th>
                      <th className="pb-4 pr-6">Order Date</th>
                      <th className="pb-4 pr-6">Estimated Delivery Date</th>
                      <th className="pb-4 pr-6">Due Date</th>
                      <th className="pb-4 pr-6">Status</th>
                      <th className="pb-4 pr-6">Weight</th>
                      <th className="pb-4 pr-6">Vendor</th>
                      <th className="pb-4">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReceive.slice(0, rowsPerPage).map((row) => {
                      const isSelected = row.orderNo === selectedOrderNo;
                      return (
                        <tr
                          key={row.id}
                          onClick={() => syncStep2FromOrder(row.orderNo)}
                          className={`cursor-pointer text-[#09090b] transition-colors ${
                            isSelected
                              ? "bg-[#d4d4d8]/60 font-medium"
                              : "hover:bg-[#d4d4d8]/30"
                          }`}
                        >
                          <td className="py-2 pr-6 pl-2 rounded-l-[6px]">
                            {row.orderNo}
                          </td>
                          <td className="py-2 pr-6">{row.type}</td>
                          <td className="py-2 pr-6">{row.orderDate}</td>
                          <td className="py-2 pr-6">{row.estDelivery}</td>
                          <td className="py-2 pr-6">{row.dueDate}</td>
                          <td className="py-2 pr-6">
                            <span className="inline-block rounded-full bg-[#d4d4d8] px-2.5 py-0.5 text-[14px] font-medium text-[#09090b]">
                              {row.status}
                            </span>
                          </td>
                          <td className="py-2 pr-6">{row.weight}</td>
                          <td className="py-2 pr-6">{row.vendor}</td>
                          <td className="py-2 pr-2 rounded-r-[6px]">
                            {row.qty}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <TablePagination
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={setRowsPerPage}
                  rangeLabel={receiveRange}
                />
              </div>
            </section>

            {/* Section 2: Enter # of Tags per Order Item */}
            <section className="flex flex-col gap-3">
              <h2 className="text-[18px] font-semibold text-[#09090b]">
                Enter # of Tags per Order Item
              </h2>
              <div className="overflow-x-auto rounded-[12px] bg-[#e4e4e7] p-6">
                <table className="w-full min-w-[820px] text-left text-[15px]">
                  <thead>
                    <tr className="font-medium text-[#09090b]">
                      <th className="pb-4 pr-6"># of Tags</th>
                      <th className="pb-4 pr-6">Order#</th>
                      <th className="pb-4 pr-6">Product Code</th>
                      <th className="pb-4 pr-6">Description</th>
                      <th className="pb-4 pr-6">Width</th>
                      <th className="pb-4 pr-6">Length</th>
                      <th className="pb-4 pr-6">Pcs</th>
                      <th className="pb-4 pr-6">Weight</th>
                      <th className="pb-4">Total Unit Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTags.slice(0, rowsPerPage).map((item) => (
                      <tr key={item.id} className="text-[#09090b]">
                        <td className="py-2 pr-6">
                          <input
                            type="number"
                            min={0}
                            value={item.tags}
                            onChange={(e) =>
                              handleTagChange(item.id, e.target.value)
                            }
                            aria-label={`Tags for order ${item.orderNo}`}
                            className="w-[74px] rounded-[8px] bg-white px-2 py-1 text-center text-[15px] text-[#09090b] focus:outline-none focus:ring-2 focus:ring-[#9f9fa9]"
                          />
                        </td>
                        <td className="py-2 pr-6">{item.orderNo}</td>
                        <td className="py-2 pr-6">{item.productCode}</td>
                        <td className="py-2 pr-6">{item.description}</td>
                        <td className="py-2 pr-6">{item.width}</td>
                        <td className="py-2 pr-6 font-medium">{item.length}</td>
                        <td className="py-2 pr-6">{item.pcs}</td>
                        <td className="py-2 pr-6">{item.weight}</td>
                        <td className="py-2">{item.totalUnitCost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <TablePagination
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={setRowsPerPage}
                  rangeLabel={tagRange}
                />
              </div>
            </section>
          </>
        ) : (
          /* Step 2: Enter Inventory Details */
          <section className="flex flex-col gap-3">
            <h2 className="text-[18px] font-semibold text-[#09090b]">
              Enter Inventory Details — Konfirmasi Barang Masuk
            </h2>
            <form
              onSubmit={(e) => void handleReceiveConfirm(e)}
              className="flex flex-col gap-5 rounded-[12px] bg-[#e4e4e7] p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Pilih Order #
                  </label>
                  <select
                    value={selectedOrderNo}
                    onChange={(e) => syncStep2FromOrder(e.target.value)}
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  >
                    {receiveItems.map((o) => (
                      <option key={o.id} value={o.orderNo}>
                        Order #{o.orderNo} — {o.vendor} ({o.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Simpan ke Inventaris
                  </label>
                  <select
                    value={targetInventory}
                    onChange={(e) =>
                      setTargetInventory(e.target.value as "pakan" | "ternak")
                    }
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  >
                    <option value="pakan">Inventaris Pakan</option>
                    <option value="ternak">Inventaris Ternak</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Nama Barang / Ras
                  </label>
                  <input
                    type="text"
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Jenis / Kategori
                  </label>
                  <input
                    type="text"
                    required
                    value={itemJenis}
                    onChange={(e) => setItemJenis(e.target.value)}
                    placeholder="Konsentrat / Hijauan / Sapi"
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Jumlah Diterima (kg / unit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={qtyReceived}
                    onChange={(e) =>
                      setQtyReceived(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Tanggal Kedaluwarsa / Masuk
                  </label>
                  <input
                    type="text"
                    required
                    value={itemExp}
                    onChange={(e) => setItemExp(e.target.value)}
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Harga / Satuan
                  </label>
                  <input
                    type="text"
                    value={itemHarga}
                    onChange={(e) => setItemHarga(e.target.value)}
                    className="rounded-[8px] border border-[#d4d4d8] bg-white px-3 py-2 text-[14px] text-[#09090b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-[#52525c]">
                    Vendor Pengirim
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedOrderObj?.vendor || "-"}
                    className="rounded-[8px] border border-[#d4d4d8] bg-[#f4f4f5] px-3 py-2 text-[14px] text-[#52525c]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d4d4d8] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="rounded-[8px] bg-[#d4d4d8] px-4 py-2 text-[14px] font-medium text-[#27272a] hover:bg-[#c4c4ca]"
                >
                  Kembali ke Step 1
                </button>
                <button
                  type="submit"
                  className="rounded-[8px] bg-[#09090b] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#27272a]"
                >
                  Simpan ke Inventaris
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </AppShell>
  );
}
