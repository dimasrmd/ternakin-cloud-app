import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "@/components/AppShell";
import {
  dashboardApi,
  exportRowsToCsv,
  pakanApi,
  type PakanItem,
} from "@/lib/api";

interface BarDay {
  day: string;
  fullDay: string;
  paid: number;
  incoming: number;
  unpaid: number;
}

const WEEKLY_CHART_DATA: BarDay[] = [
  { day: "Mon", fullDay: "Monday", paid: 3400, incoming: 2300, unpaid: 2300 },
  { day: "Tue", fullDay: "Tuesday", paid: 2600, incoming: 2900, unpaid: 1500 },
  { day: "Wed", fullDay: "Wednesday", paid: 3800, incoming: 1500, unpaid: 1500 },
  { day: "Thu", fullDay: "Thursday", paid: 1600, incoming: 2300, unpaid: 2600 },
  { day: "Fri", fullDay: "Friday", paid: 4100, incoming: 2100, unpaid: 1400 },
  { day: "Sat", fullDay: "Saturday", paid: 3300, incoming: 800, unpaid: 900 },
  { day: "Sun", fullDay: "Sunday", paid: 2300, incoming: 1700, unpaid: 1300 },
];

const INITIAL_TRANSACTIONS: PakanItem[] = [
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
    stok: 180,
    stokMin: 100,
    satuan: "kg",
    harga: "Rp 2500",
    supplier: "Hengki",
    exp: "29/11/2026",
  },
];

interface KpiCardProps {
  title: string;
  icon: string;
  value: string;
  breakdown: { label: string; pct: number }[];
}

function KpiCard({ title, icon, value, breakdown }: KpiCardProps) {
  const [period, setPeriod] = useState<"Weekly" | "Monthly">("Weekly");

  return (
    <div className="flex flex-col justify-between gap-3 rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={icon}
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0"
          />
          <h2 className="text-[18px] font-semibold text-[#09090b]">{title}</h2>
        </div>

        <button
          type="button"
          onClick={() =>
            setPeriod((prev) => (prev === "Weekly" ? "Monthly" : "Weekly"))
          }
          className="flex items-center gap-1 rounded-[8px] border border-[#e4e4e7] px-2 py-1 text-[13px] font-medium text-[#09090b] transition-colors hover:bg-[#f4f4f5]"
        >
          <span>{period}</span>
          <img
            src="/assets/imgTablerIconChevronDown1_60aacb.svg"
            alt=""
            width={16}
            height={16}
            className="size-4"
          />
        </button>
      </div>

      <p className="text-[32px] font-semibold leading-tight tracking-tight text-[#09090b]">
        {value}
      </p>

      <div className="flex h-2 w-full gap-1 overflow-hidden">
        {breakdown.map((item, idx) => (
          <div
            key={item.label}
            style={{ width: `${item.pct}%` }}
            className={`h-full rounded-full ${
              idx === 0
                ? "bg-[#9f9fa9]"
                : idx === 1
                  ? "bg-[#d4d4d8]"
                  : "bg-[#e4e4e7]"
            }`}
          />
        ))}
      </div>

      <div className="flex flex-col gap-1.5 pt-1">
        {breakdown.map((item, idx) => (
          <div
            key={item.label}
            className="flex items-center justify-between text-[13px]"
          >
            <div className="flex items-center gap-2 text-[#71717b]">
              <span
                className={`size-2 rounded-full ${
                  idx === 1 ? "bg-[#d4d4d8]" : "bg-[#e4e4e7]"
                }`}
              />
              <span>{item.label}</span>
            </div>
            <span className="font-medium text-[#09090b]">{item.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [hoveredDay, setHoveredDay] = useState<string>("Fri");
  const [searchTx, setSearchTx] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [transactions, setTransactions] =
    useState<PakanItem[]>(INITIAL_TRANSACTIONS);
  const [reorderedItems, setReorderedItems] = useState<Record<string, boolean>>(
    {}
  );

  const loadDashboardData = useCallback(async () => {
    try {
      const [, pakanData] = await Promise.all([
        dashboardApi.getSummary().catch(() => null),
        pakanApi.list(),
      ]);
      if (Array.isArray(pakanData)) {
        setTransactions(pakanData);
      }
    } catch {
      // fallback ke data lokal jika backend offline
    }
  }, []);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const activeBar =
    WEEKLY_CHART_DATA.find((d) => d.day === hoveredDay) ??
    WEEKLY_CHART_DATA[4];

  const filteredTx = transactions
    .filter((tx) =>
      `${tx.nama} ${tx.jenis} ${tx.supplier}`
        .toLowerCase()
        .includes(searchTx.toLowerCase())
    )
    .sort((a, b) =>
      sortAsc ? a.nama.localeCompare(b.nama) : b.nama.localeCompare(a.nama)
    );

  return (
    <AppShell breadcrumbs={[{ label: "Dashboard" }]}>
      <div className="flex flex-col gap-5">
        {/* Top 3 KPI Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <KpiCard
            title="Paid Packages"
            icon="/assets/imgTablerIconCashBanknoteCheck.svg"
            value="8,921"
            breakdown={[
              { label: "Pakan", pct: 45 },
              { label: "Ternak", pct: 35 },
              { label: "Kandang", pct: 20 },
            ]}
          />
          <KpiCard
            title="Unpaid Packages"
            icon="/assets/imgTablerIconCashBanknoteDollar.svg"
            value="1,201"
            breakdown={[
              { label: "Pakan", pct: 15 },
              { label: "Ternak", pct: 35 },
              { label: "Kandang", pct: 50 },
            ]}
          />
          <KpiCard
            title="Incoming Packages"
            icon="/assets/imgTablerIconTransitionBottom.svg"
            value="2,530"
            breakdown={[
              { label: "Pakan", pct: 45 },
              { label: "Ternak", pct: 35 },
              { label: "Kandang", pct: 20 },
            ]}
          />
        </section>

        {/* Middle Row: Inventory Overview + Tracker & Reminder */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
          <div className="flex flex-col justify-between rounded-[8px] border border-[#e4e4e7] bg-white p-5 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/imgTablerIconArchive1.svg"
                  alt=""
                  width={22}
                  height={22}
                  className="size-[22px]"
                />
                <h2 className="text-[18px] font-semibold text-[#09090b]">
                  Inventory Overview
                </h2>
              </div>
              <button
                type="button"
                className="flex items-center gap-1 rounded-[8px] border border-[#e4e4e7] px-2.5 py-1 text-[13px] font-medium text-[#09090b] hover:bg-[#f4f4f5]"
              >
                <span>Weekly</span>
                <img
                  src="/assets/imgTablerIconChevronDown1_60aacb.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4"
                />
              </button>
            </div>

            <div className="relative mt-6 flex gap-4">
              <div className="flex h-[220px] flex-col justify-between text-right text-[12px] text-[#52525c]">
                <span>10,000</span>
                <span>8,000</span>
                <span>6,000</span>
                <span>4,000</span>
                <span>2,000</span>
                <span>0</span>
              </div>

              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-0 flex h-[220px] flex-col justify-between">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="w-full border-b border-dashed border-[#e4e4e7]"
                    />
                  ))}
                </div>

                <div className="pointer-events-none absolute left-[28%] top-2 z-10 w-[200px] rounded-[8px] border border-[#e4e4e7] bg-white p-3 shadow-md">
                  <p className="mb-2 text-[14px] font-medium text-[#09090b]">
                    {activeBar.fullDay}
                  </p>
                  <div className="flex flex-col gap-1.5 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#71717b]">
                        <span className="size-2 rounded-full bg-[#e4e4e7]" />
                        Unpaid Package
                      </span>
                      <span className="rounded bg-[#e4e4e7] px-2 py-0.5 font-medium text-[#09090b]">
                        {activeBar.day === "Fri"
                          ? 201
                          : Math.round(activeBar.unpaid / 7)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#71717b]">
                        <span className="size-2 rounded-full bg-[#d4d4d8]" />
                        Incoming Package
                      </span>
                      <span className="rounded bg-[#e4e4e7] px-2 py-0.5 font-medium text-[#09090b]">
                        {activeBar.day === "Fri"
                          ? 398
                          : Math.round(activeBar.incoming / 6)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#71717b]">
                        <span className="size-2 rounded-full bg-[#9f9fa9]" />
                        Paid Package
                      </span>
                      <span className="rounded bg-[#e4e4e7] px-2 py-0.5 font-medium text-[#09090b]">
                        {activeBar.day === "Fri"
                          ? 872
                          : Math.round(activeBar.paid / 5)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative flex h-[220px] items-end justify-around gap-2 px-2">
                  {WEEKLY_CHART_DATA.map((item) => {
                    const maxVal = 10000;
                    const paidH = (item.paid / maxVal) * 220;
                    const incomingH = (item.incoming / maxVal) * 220;
                    const unpaidH = (item.unpaid / maxVal) * 220;

                    return (
                      <button
                        key={item.day}
                        type="button"
                        onMouseEnter={() => setHoveredDay(item.day)}
                        onClick={() => setHoveredDay(item.day)}
                        className="group flex flex-col items-center focus:outline-none"
                      >
                        <div className="flex w-10 flex-col-reverse overflow-hidden rounded-t-[3px] sm:w-12">
                          <div
                            style={{ height: `${paidH}px` }}
                            className="w-full bg-[#9f9fa9] transition-opacity group-hover:opacity-90"
                          />
                          <div
                            style={{ height: `${incomingH}px` }}
                            className="w-full bg-[#d4d4d8] transition-opacity group-hover:opacity-90"
                          />
                          <div
                            style={{ height: `${unpaidH}px` }}
                            className="w-full bg-[#e4e4e7] transition-opacity group-hover:opacity-90"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex justify-around px-2 text-[12px] text-[#52525c]">
                  {WEEKLY_CHART_DATA.map((item) => (
                    <span
                      key={item.day}
                      className={
                        hoveredDay === item.day
                          ? "font-semibold text-[#09090b]"
                          : ""
                      }
                    >
                      {item.day}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    exportRowsToCsv(
                      "dashboard-inventory-overview.csv",
                      [
                        { key: "fullDay", label: "Hari" },
                        { key: "paid", label: "Paid Package" },
                        { key: "incoming", label: "Incoming Package" },
                        { key: "unpaid", label: "Unpaid Package" },
                      ],
                      WEEKLY_CHART_DATA
                    )
                  }
                  className="flex items-center gap-1.5 rounded-[6px] border border-[#e4e4e7] px-2.5 py-1 text-[12px] font-medium text-[#09090b] hover:bg-[#f4f4f5]"
                >
                  <span>CSV</span>
                  <img
                    src="/assets/imgTablerIconDownload.svg"
                    alt=""
                    width={14}
                    height={14}
                    className="size-3.5"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 rounded-[6px] border border-[#e4e4e7] px-2.5 py-1 text-[12px] font-medium text-[#09090b] hover:bg-[#f4f4f5]"
                >
                  <span>PDF</span>
                  <img
                    src="/assets/imgTablerIconDownload.svg"
                    alt=""
                    width={14}
                    height={14}
                    className="size-3.5"
                  />
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-[12px]">
                <span className="text-[#71717b]">From last week</span>
                <span className="font-semibold text-[#09090b]">45%</span>
                <img
                  src="/assets/imgTablerIconArrowNarrowUpDashed.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="size-3.5"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[8px] border border-[#e4e4e7] bg-white p-4 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/imgTablerIconSearch_c7c6ae.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="size-5"
                />
                <h2 className="text-[17px] font-semibold text-[#09090b]">
                  Tracker &amp; Reminder
                </h2>
              </div>
              <button
                type="button"
                aria-label="More options"
                className="rounded border border-[#e4e4e7] p-1 hover:bg-[#f4f4f5]"
              >
                <img
                  src="/assets/imgTablerIconDots.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4"
                />
              </button>
            </div>

            <div className="rounded-[8px] border border-[#e4e4e7] p-3">
              <p className="mb-3 text-[13px] font-semibold text-[#09090b]">
                Item Running Out of Stocks
              </p>
              <div className="flex flex-col gap-3">
                {[
                  { name: "Dedak Ayam", count: "238/1000" },
                  { name: "Kibbles", count: "28/800" },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="size-7 shrink-0 rounded-[4px] bg-[#e4e4e7]" />
                      <div>
                        <p className="text-[13px] font-medium text-[#52525c]">
                          {item.name}
                        </p>
                        <p className="flex items-center gap-1 text-[12px] font-semibold text-[#09090b]">
                          <img
                            src="/assets/imgTablerIconAlertCircle.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="size-3.5"
                          />
                          {item.count}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setReorderedItems((prev) => ({
                          ...prev,
                          [item.name]: true,
                        }))
                      }
                      className="rounded-[6px] bg-[#d4d4d8] px-2.5 py-1 text-[12px] font-medium text-[#27272a] transition-colors hover:bg-[#a1a1aa] hover:text-white"
                    >
                      {reorderedItems[item.name] ? "Ordered" : "Re-Order"}
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setReorderedItems({
                      "Dedak Ayam": true,
                      Kibbles: true,
                    })
                  }
                  className="mt-1 w-full rounded-[6px] border border-[#e4e4e7] py-1.5 text-[12px] font-medium text-[#09090b] transition-colors hover:bg-[#f4f4f5]"
                >
                  Re-Order ALL
                </button>
              </div>
            </div>

            <div className="rounded-[8px] border border-[#e4e4e7] p-3">
              <p className="mb-3 text-[13px] font-semibold text-[#09090b]">
                Overstock Potentials
              </p>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="size-7 shrink-0 rounded-[4px] bg-[#e4e4e7]" />
                    <div>
                      <p className="text-[13px] font-medium text-[#52525c]">
                        Jerami
                      </p>
                      <p className="text-[12px] font-semibold text-[#09090b]">
                        929/1000
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/inventory/storage"
                    className="rounded-[6px] bg-[#d4d4d8] px-2.5 py-1 text-[12px] font-medium text-[#27272a] hover:bg-[#a1a1aa] hover:text-white"
                  >
                    Manage
                  </Link>
                </div>

                <div className="flex items-center justify-between gap-2 opacity-50">
                  <div className="flex items-center gap-2.5">
                    <div className="size-7 shrink-0 rounded-[4px] bg-[#e4e4e7]" />
                    <p className="text-[13px] font-medium text-[#52525c]">
                      Vitamin
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded-[6px] bg-[#d4d4d8] px-2.5 py-1 text-[12px] font-medium text-[#27272a]"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </div>

            <Link
              to="/reports"
              className="flex items-center justify-center gap-1 text-[12px] font-medium text-[#09090b] hover:text-[#52525c]"
            >
              <span>See More</span>
              <img
                src="/assets/imgTablerIconChevronsDown.svg"
                alt=""
                width={14}
                height={14}
                className="size-3.5"
              />
            </Link>
          </div>
        </section>

        {/* Bottom Row: Order & Transaction */}
        <section className="rounded-[8px] border border-[#e4e4e7] bg-white p-5 shadow-[0px_2px_1.25px_rgba(0,0,0,0.08)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/imgTablerIconArchive1.svg"
                alt=""
                width={22}
                height={22}
                className="size-[22px]"
              />
              <h2 className="text-[18px] font-semibold text-[#09090b]">
                Order &amp; Transaction
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-[8px] bg-[#f4f4f5] px-3 py-1.5">
                <img
                  src="/assets/imgTablerIconSearch1.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4 opacity-60"
                />
                <input
                  type="text"
                  value={searchTx}
                  onChange={(e) => setSearchTx(e.target.value)}
                  placeholder="Search Transaction"
                  className="w-40 bg-transparent text-[13px] text-[#09090b] placeholder:text-[#71717b] focus:outline-none sm:w-52"
                />
              </div>

              <button
                type="button"
                onClick={() => setSortAsc((prev) => !prev)}
                className="flex items-center gap-1 rounded-[8px] border border-[#e4e4e7] px-2.5 py-1.5 text-[13px] font-medium text-[#09090b] hover:bg-[#f4f4f5]"
              >
                <span>{sortAsc ? "Sort A-Z" : "Sort Z-A"}</span>
                <img
                  src="/assets/imgTablerIconChevronDown1_60aacb.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4"
                />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#e4e4e7] text-[13px] font-semibold text-[#09090b]">
                  <th className="py-2.5 pr-4">No</th>
                  <th className="py-2.5 pr-4">Nama</th>
                  <th className="py-2.5 pr-4">Jenis Pakan</th>
                  <th className="py-2.5 pr-4">Stok</th>
                  <th className="py-2.5 pr-4">Stok Minimum</th>
                  <th className="py-2.5 pr-4">Satuan</th>
                  <th className="py-2.5 pr-4">Harga/satuan</th>
                  <th className="py-2.5 pr-4">Supplier</th>
                  <th className="py-2.5">Tanggal Kedaluwarsa</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.map((tx) => (
                  <tr
                    key={tx.no}
                    className="border-b border-[#f4f4f5] last:border-b-0"
                  >
                    <td className="py-3 pr-4 text-[#09090b]">{tx.no}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.nama}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.jenis}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.stok}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.stokMin}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.satuan}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.harga}</td>
                    <td className="py-3 pr-4 text-[#09090b]">{tx.supplier}</td>
                    <td className="py-3 text-[#09090b]">{tx.exp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
