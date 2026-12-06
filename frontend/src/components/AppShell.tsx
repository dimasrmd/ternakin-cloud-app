import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  notificationsApi,
  type CalendarEventItem,
  type NotificationItem,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AppShellProps {
  breadcrumbs: BreadcrumbItem[];
  children: React.ReactNode;
}

const FALLBACK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    type: "low_stock",
    title: "Stok Jerami Kering menipis",
    detail: "Tersisa 90 kg (minimum 100 kg)",
    targetPath: "/inventory/pakan",
  },
  {
    id: "notif-2",
    type: "incoming",
    title: "2 pesanan Incoming sedang dikirim",
    detail: "Periksa tab Incoming untuk membuat tag & menerima stok.",
    targetPath: "/inventory/incoming",
  },
];

const FALLBACK_EVENTS: CalendarEventItem[] = [
  {
    id: "cal-1",
    date: "18/11/2026",
    category: "Pengiriman (Sending)",
    title: "Order #67678 — Rico Lubis (20 unit)",
    targetPath: "/inventory/incoming",
  },
  {
    id: "cal-2",
    date: "29/11/2026",
    category: "Kedaluwarsa Pakan",
    title: "Konsentrat Sapi (201 kg)",
    targetPath: "/inventory/pakan",
  },
];

export default function AppShell({ breadcrumbs, children }: AppShellProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isInventoryRoute = pathname.startsWith("/inventory");
  const [inventoryOpen, setInventoryOpen] = useState<boolean>(
    isInventoryRoute || true
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [openPopover, setOpenPopover] = useState<
    null | "calendar" | "notif" | "profile"
  >(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    FALLBACK_NOTIFICATIONS
  );
  const [calendarEvents, setCalendarEvents] =
    useState<CalendarEventItem[]>(FALLBACK_EVENTS);
  const [notifRead, setNotifRead] = useState(false);

  const headerRightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    notificationsApi
      .get()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.notifications)) {
          setNotifications(res.notifications);
        }
        if (Array.isArray(res?.calendarEvents)) {
          setCalendarEvents(res.calendarEvents);
        }
      })
      .catch(() => {
        // Keep fallback items if backend offline
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        headerRightRef.current &&
        !headerRightRef.current.contains(e.target as Node)
      ) {
        setOpenPopover(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isDashboard = pathname === "/dashboard" || pathname === "/";
  const isStorage = pathname === "/inventory/storage";
  const isIncoming = pathname === "/inventory/incoming";
  const isTernak = pathname === "/inventory/ternak";
  const isPakan = pathname === "/inventory/pakan";
  const isKandang = pathname === "/inventory/kandang";
  const isReports = pathname === "/reports";
  const isStaff = pathname === "/staff";
  const isSuppliers = pathname === "/suppliers";
  const isTeam = pathname === "/team";

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.email
    : "Borjuis Botatuli";

  const handleLogout = async () => {
    setOpenPopover(null);
    await logout();
    navigate("/login");
  };

  const unreadCount = notifRead ? 0 : notifications.length;

  const sidebarContent = (
    <div className="flex h-full flex-col gap-8 px-6 py-12 lg:py-16">
      <Link
        to="/dashboard"
        className="text-[32px] font-semibold leading-normal tracking-tight text-[#09090b]"
      >
        Ternakin
      </Link>

      <nav className="flex flex-1 flex-col justify-between">
        <div className="flex flex-col gap-4">
          <Link
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 text-[16px] font-medium transition-colors hover:text-[#09090b]"
          >
            <img
              src={
                isDashboard
                  ? "/assets/imgTablerIconDashboard_61d009.svg"
                  : "/assets/imgTablerIconDashboard.svg"
              }
              alt=""
              width={24}
              height={24}
              className="size-6 shrink-0"
            />
            <span className={isDashboard ? "text-[#09090b]" : "text-[#71717b]"}>
              Dashboard
            </span>
          </Link>

          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={() => setInventoryOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-[16px] font-semibold transition-colors hover:text-[#09090b]"
            >
              <span className="flex items-center gap-3">
                <img
                  src={
                    isInventoryRoute
                      ? "/assets/imgTablerIconArchive.svg"
                      : "/assets/imgTablerIconArchive_afd01b.svg"
                  }
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 shrink-0"
                />
                <span
                  className={
                    isInventoryRoute ? "text-[#09090b]" : "text-[#71717b]"
                  }
                >
                  Inventory
                </span>
              </span>
              <img
                src="/assets/imgTablerIconChevronDown.svg"
                alt=""
                width={24}
                height={24}
                className={`size-6 shrink-0 transition-transform duration-200 ${
                  inventoryOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {inventoryOpen && (
              <div className="flex items-stretch gap-[10px]">
                <div className="relative w-6 shrink-0">
                  <img
                    src="/assets/imgChildLine.svg"
                    alt=""
                    width={24}
                    height={160}
                    className="h-full w-6 object-contain"
                  />
                </div>
                <div className="flex flex-col justify-center gap-3">
                  <Link
                    to="/inventory/storage"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-[16px] font-semibold transition-colors hover:text-[#09090b]"
                  >
                    <img
                      src="/assets/imgTablerIconPackage.svg"
                      alt=""
                      width={24}
                      height={24}
                      className={`size-6 shrink-0 ${isStorage ? "brightness-0" : ""}`}
                    />
                    <span
                      className={isStorage ? "text-[#09090b]" : "text-[#71717b]"}
                    >
                      Storage
                    </span>
                  </Link>
                  <Link
                    to="/inventory/incoming"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-[16px] font-semibold transition-colors hover:text-[#09090b]"
                  >
                    <img
                      src={
                        isIncoming
                          ? "/assets/imgTablerIconTransitionBottom.svg"
                          : "/assets/imgTablerIconTransitionBottom_d25da9.svg"
                      }
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <span
                      className={isIncoming ? "text-[#09090b]" : "text-[#71717b]"}
                    >
                      Incoming
                    </span>
                  </Link>
                  <Link
                    to="/inventory/ternak"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-[16px] font-semibold transition-colors hover:text-[#09090b]"
                  >
                    <img
                      src={
                        isTernak
                          ? "/assets/imgTablerIconHorse_98bdeb.svg"
                          : "/assets/imgTablerIconHorse.svg"
                      }
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <span
                      className={isTernak ? "text-[#09090b]" : "text-[#71717b]"}
                    >
                      Ternak
                    </span>
                  </Link>
                  <Link
                    to="/inventory/pakan"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-[16px] font-semibold transition-colors hover:text-[#09090b]"
                  >
                    <img
                      src={
                        isPakan
                          ? "/assets/imgTablerIconApple_53253e.svg"
                          : "/assets/imgTablerIconApple.svg"
                      }
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <span
                      className={isPakan ? "text-[#09090b]" : "text-[#71717b]"}
                    >
                      Pakan
                    </span>
                  </Link>
                  <Link
                    to="/inventory/kandang"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-[16px] font-semibold transition-colors hover:text-[#09090b]"
                  >
                    <img
                      src={
                        isKandang
                          ? "/assets/imgTablerIconBuildingCottage_a61048.svg"
                          : "/assets/imgTablerIconBuildingCottage.svg"
                      }
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <span
                      className={isKandang ? "text-[#09090b]" : "text-[#71717b]"}
                    >
                      Kandang
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/reports"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 text-[16px] font-medium transition-colors hover:text-[#09090b]"
          >
            <img
              src="/assets/imgTablerIconReportAnalytics.svg"
              alt=""
              width={24}
              height={24}
              className={`size-6 shrink-0 ${isReports ? "brightness-0" : ""}`}
            />
            <span className={isReports ? "font-semibold text-[#09090b]" : "text-[#71717b]"}>
              Reports
            </span>
          </Link>

          <Link
            to="/staff"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 text-[16px] font-medium transition-colors hover:text-[#09090b]"
          >
            <img
              src="/assets/imgTablerIconUser.svg"
              alt=""
              width={24}
              height={24}
              className={`size-6 shrink-0 ${isStaff ? "brightness-0" : ""}`}
            />
            <span className={isStaff ? "font-semibold text-[#09090b]" : "text-[#71717b]"}>
              Staff
            </span>
          </Link>

          <Link
            to="/suppliers"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 text-[16px] font-medium transition-colors hover:text-[#09090b]"
          >
            <img
              src="/assets/imgTablerIconShoppingBag.svg"
              alt=""
              width={24}
              height={24}
              className={`size-6 shrink-0 ${isSuppliers ? "brightness-0" : ""}`}
            />
            <span className={isSuppliers ? "font-semibold text-[#09090b]" : "text-[#71717b]"}>
              Suppliers
            </span>
          </Link>

          <Link
            to="/team"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 text-[16px] font-medium transition-colors hover:text-[#09090b]"
          >
            <svg
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`size-6 shrink-0 ${isTeam ? "text-[#09090b]" : "text-[#71717b]"}`}
              aria-hidden="true"
            >
              <path d="M10 13a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
              <path d="M8 21v-1a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v1" />
              <path d="M15 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
              <path d="M17 10h2a2 2 0 0 1 2 2v1" />
              <path d="M5 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
              <path d="M3 13v-1a2 2 0 0 1 2 -2h2" />
            </svg>
            <span className={isTeam ? "font-semibold text-[#09090b]" : "text-[#71717b]"}>
              Profil Anggota
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="mt-8 flex items-center gap-3 text-left text-[16px] font-medium text-[#71717b] transition-colors hover:text-[#09090b]"
        >
          <img
            src="/assets/imgTablerIconSettings.svg"
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0"
          />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-[#09090b]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[240px] shrink-0 border-r border-[#cad5e2] bg-[#f1f5f9] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[240px] border-r border-[#cad5e2] bg-[#f1f5f9]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#e4e4e7] bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-1.5 text-[#52525c] hover:bg-[#f4f4f5] lg:hidden"
              aria-label="Open menu"
            >
              <svg
                className="size-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <nav className="flex items-center gap-2 text-[16px]">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.label}>
                    {idx > 0 && <span className="text-[#71717b]">/</span>}
                    {crumb.href && !isLast ? (
                      <Link
                        to={crumb.href}
                        className="font-normal text-[#71717b] hover:text-[#09090b]"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={
                          isLast
                            ? "font-medium text-[#09090b]"
                            : "font-normal text-[#71717b]"
                        }
                      >
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div
            ref={headerRightRef}
            className="relative flex items-center gap-4 sm:gap-5"
          >
            {/* Calendar Button + Popover */}
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) =>
                  prev === "calendar" ? null : "calendar"
                )
              }
              className={`rounded-md p-1.5 text-[#09090b] transition-colors hover:bg-[#f4f4f5] ${
                openPopover === "calendar" ? "bg-[#f4f4f5]" : ""
              }`}
              aria-label="Calendar"
            >
              <img
                src="/assets/imgTablerIconCalendarWeek.svg"
                alt=""
                width={20}
                height={20}
                className="size-5"
              />
            </button>

            {/* Notifications Button + Popover */}
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) => (prev === "notif" ? null : "notif"))
              }
              className={`relative rounded-md p-1.5 text-[#09090b] transition-colors hover:bg-[#f4f4f5] ${
                openPopover === "notif" ? "bg-[#f4f4f5]" : ""
              }`}
              aria-label="Notifications"
            >
              <img
                src="/assets/imgTablerIconBell.svg"
                alt=""
                width={20}
                height={20}
                className="size-5"
              />
              {unreadCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#09090b] text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile Button + Dropdown */}
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) =>
                  prev === "profile" ? null : "profile"
                )
              }
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-[#f4f4f5]"
              title="Akun & Logout"
            >
              <img
                src="/assets/imgRectangle2.png"
                alt={displayName}
                width={32}
                height={32}
                className="size-8 rounded-full object-cover"
              />
              <span className="hidden text-[14px] font-medium text-[#09090b] sm:inline">
                {displayName}
              </span>
            </button>

            {/* Calendar Popover */}
            {openPopover === "calendar" && (
              <div className="absolute right-0 top-12 z-40 w-[320px] rounded-[10px] border border-[#e4e4e7] bg-white p-4 shadow-lg">
                <div className="mb-3 flex items-center justify-between border-b border-[#e4e4e7] pb-2">
                  <p className="text-[14px] font-semibold text-[#09090b]">
                    Jadwal &amp; Pengingat Tanggal
                  </p>
                  <span className="text-[12px] text-[#71717b]">
                    {calendarEvents.length} agenda
                  </span>
                </div>
                <div className="flex max-h-[280px] flex-col gap-2.5 overflow-y-auto">
                  {calendarEvents.length === 0 ? (
                    <p className="py-4 text-center text-[13px] text-[#71717b]">
                      Belum ada jadwal mendatang.
                    </p>
                  ) : (
                    calendarEvents.map((ev) => (
                      <Link
                        key={ev.id}
                        to={ev.targetPath}
                        onClick={() => setOpenPopover(null)}
                        className="flex items-start justify-between gap-3 rounded-[8px] bg-[#f8fafc] p-2.5 transition-colors hover:bg-[#f4f4f5]"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#71717b]">
                            {ev.category}
                          </p>
                          <p className="truncate text-[13px] font-medium text-[#09090b]">
                            {ev.title}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-[6px] bg-[#e4e4e7] px-2 py-0.5 text-[11px] font-medium text-[#27272a]">
                          {ev.date}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Notifications Popover */}
            {openPopover === "notif" && (
              <div className="absolute right-0 top-12 z-40 w-[320px] rounded-[10px] border border-[#e4e4e7] bg-white p-4 shadow-lg">
                <div className="mb-3 flex items-center justify-between border-b border-[#e4e4e7] pb-2">
                  <p className="text-[14px] font-semibold text-[#09090b]">
                    Notifikasi
                  </p>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotifRead(true)}
                      className="text-[12px] font-medium text-[#71717b] hover:text-[#09090b]"
                    >
                      Tandai dibaca
                    </button>
                  )}
                </div>
                <div className="flex max-h-[280px] flex-col gap-2.5 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-[13px] text-[#71717b]">
                      Tidak ada peringatan saat ini.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n.id}
                        to={n.targetPath}
                        onClick={() => setOpenPopover(null)}
                        className={`rounded-[8px] p-2.5 transition-colors hover:bg-[#e4e4e7]/70 ${
                          notifRead ? "bg-[#f8fafc]" : "bg-[#f4f4f5]"
                        }`}
                      >
                        <p className="text-[13px] font-semibold text-[#09090b]">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#52525c]">
                          {n.detail}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Profile Popover */}
            {openPopover === "profile" && (
              <div className="absolute right-0 top-12 z-40 w-[240px] rounded-[10px] border border-[#e4e4e7] bg-white p-3.5 shadow-lg">
                <div className="border-b border-[#e4e4e7] pb-2.5">
                  <p className="text-[14px] font-semibold text-[#09090b]">
                    {displayName}
                  </p>
                  <p className="text-[12px] text-[#71717b]">
                    {user?.email || "hello@gmail.com"}
                  </p>
                  <span className="mt-1.5 inline-block rounded-full bg-[#e4e4e7] px-2 py-0.5 text-[11px] font-medium text-[#27272a]">
                    {user?.role || "Inventory Manager"}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-col gap-1">
                  <Link
                    to="/team"
                    onClick={() => setOpenPopover(null)}
                    className="rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium text-[#52525c] hover:bg-[#f4f4f5] hover:text-[#09090b]"
                  >
                    Profil Anggota Kelompok
                  </Link>
                  <Link
                    to="/staff"
                    onClick={() => setOpenPopover(null)}
                    className="rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium text-[#52525c] hover:bg-[#f4f4f5] hover:text-[#09090b]"
                  >
                    Kelola Staff
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="w-full rounded-[6px] px-2.5 py-1.5 text-left text-[13px] font-medium text-[#09090b] hover:bg-[#e4e4e7]"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 bg-white px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
