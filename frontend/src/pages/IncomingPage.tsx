import { useCallback, useEffect, useState } from "react";
import ApiStatusBadge from "@/components/ApiStatusBadge";
import AppShell from "@/components/AppShell";
import InventoryToolbar from "@/components/InventoryToolbar";
import TablePagination from "@/components/TablePagination";
import {
  incomingApi,
  type ApiConnectionStatus,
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
    id: 3,
    orderNo: "67680",
    type: "Subscription",
    orderDate: "16/11/2026",
    estDelivery: "18/11/2026",
    dueDate: "19/11/2026",
    status: "Sending",
    weight: "5kg",
    vendor: "Rico Lubis",
    qty: 20,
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
    tags: 2,
    orderNo: "67679",
    productCode: "TS-PM0",
    description: "Dedak Ayam",
    width: "200cm",
    length: "-",
    pcs: "6pcs",
    weight: "5kg",
    totalUnitCost: "Rp 20.000/pcs",
  },
  {
    id: 3,
    tags: 2,
    orderNo: "67680",
    productCode: "TS-PM0",
    description: "Dedak Ayam",
    width: "200cm",
    length: "-",
    pcs: "6pcs",
    weight: "5kg",
    totalUnitCost: "Rp 20.000/pcs",
  },
];

export default function IncomingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [receiveItems, setReceiveItems] = useState<IncomingReceiveItem[]>(
    INITIAL_ITEMS_TO_RECEIVE
  );
  const [tagItems, setTagItems] =
    useState<IncomingTagItem[]>(INITIAL_TAG_ITEMS);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [apiStatus, setApiStatus] = useState<ApiConnectionStatus>("loading");

  const loadIncoming = useCallback(async () => {
    setApiStatus("loading");
    try {
      const data = await incomingApi.list();
      if (data?.itemsToReceive && Array.isArray(data.itemsToReceive)) {
        setReceiveItems(data.itemsToReceive);
      }
      if (data?.tagItems && Array.isArray(data.tagItems)) {
        setTagItems(data.tagItems);
      }
      setApiStatus("connected");
    } catch {
      setApiStatus("offline");
    }
  }, []);

  useEffect(() => {
    void loadIncoming();
  }, [loadIncoming]);

  const handleTagChange = (id: number, value: string) => {
    const num = Math.max(0, Number(value) || 0);
    setTagItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, tags: num } : item))
    );
    void incomingApi.updateTag(id, num).catch(() => {
      // Fallback to local state when incoming endpoint is not yet active
    });
  };

  const filteredReceive = receiveItems.filter((row) =>
    `${row.orderNo} ${row.vendor} ${row.type}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const filteredTags = tagItems.filter((item) =>
    `${item.orderNo} ${item.productCode} ${item.description}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const receiveRange =
    filteredReceive.length === 0
      ? "0 of 0"
      : `1-${Math.min(rowsPerPage, filteredReceive.length)} of ${filteredReceive.length}`;

  const tagRange =
    filteredTags.length === 0
      ? "0 of 0"
      : `1-${Math.min(rowsPerPage, filteredTags.length)} of ${filteredTags.length}`;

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
          filterLabel="Hewan"
          filterOptions={["Sapi", "Kambing", "Ayam"]}
          incomingCount={receiveItems.length}
        />

        {/* Stepper & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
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
                <span className="flex size-6 items-center justify-center rounded-[4px] bg-white text-[14px] font-medium text-black">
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
                <span className="flex size-6 items-center justify-center rounded-[4px] bg-transparent text-[14px] font-medium text-black">
                  2
                </span>
                <span>Enter Inventory Details</span>
              </button>
            </div>

            <ApiStatusBadge
              status={apiStatus}
              onRetry={() => void loadIncoming()}
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="rounded-[8px] bg-[#9f9fa9] px-4 py-2 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#71717b] hover:text-white"
            >
              Continue
            </button>
            <button
              type="button"
              className="rounded-[8px] bg-[#d4d4d8] px-4 py-2 text-[14px] font-medium text-[#71717b] transition-colors hover:bg-[#c4c4ca] hover:text-[#09090b]"
            >
              Item Reports
            </button>
          </div>
        </div>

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
                {filteredReceive.slice(0, rowsPerPage).map((row) => (
                  <tr key={row.id} className="text-[#09090b]">
                    <td className="py-2 pr-6">{row.orderNo}</td>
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
                    <td className="py-2">{row.qty}</td>
                  </tr>
                ))}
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
      </div>
    </AppShell>
  );
}
