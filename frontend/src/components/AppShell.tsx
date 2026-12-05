import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AppShellProps {
  breadcrumbs: BreadcrumbItem[];
  children: React.ReactNode;
}

export default function AppShell({ breadcrumbs, children }: AppShellProps) {
  const { pathname } = useLocation();
  const isInventoryRoute = pathname.startsWith("/inventory");
  const [inventoryOpen, setInventoryOpen] = useState<boolean>(
    isInventoryRoute || true
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDashboard = pathname === "/dashboard" || pathname === "/";
  const isIncoming = pathname === "/inventory/incoming";
  const isTernak = pathname === "/inventory/ternak";
  const isPakan = pathname === "/inventory/pakan";
  const isKandang = pathname === "/inventory/kandang";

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
                    to="/inventory/incoming"
                    className="flex items-center gap-3 text-[16px] font-semibold text-[#71717b] transition-colors hover:text-[#09090b]"
                  >
                    <img
                      src="/assets/imgTablerIconPackage.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 shrink-0"
                    />
                    <span>Storage</span>
                  </Link>
                  <Link
                    to="/inventory/incoming"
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
            to="/dashboard"
            className="flex items-center gap-3 text-[16px] font-medium text-[#71717b] transition-colors hover:text-[#09090b]"
          >
            <img
              src="/assets/imgTablerIconReportAnalytics.svg"
              alt=""
              width={24}
              height={24}
              className="size-6 shrink-0"
            />
            <span>Reports</span>
          </Link>

          <Link
            to="/dashboard"
            className="flex items-center gap-3 text-[16px] font-medium text-[#71717b] transition-colors hover:text-[#09090b]"
          >
            <img
              src="/assets/imgTablerIconUser.svg"
              alt=""
              width={24}
              height={24}
              className="size-6 shrink-0"
            />
            <span>Staff</span>
          </Link>

          <Link
            to="/dashboard"
            className="flex items-center gap-3 text-[16px] font-medium text-[#71717b] transition-colors hover:text-[#09090b]"
          >
            <img
              src="/assets/imgTablerIconShoppingBag.svg"
              alt=""
              width={24}
              height={24}
              className="size-6 shrink-0"
            />
            <span>Suppliers</span>
          </Link>
        </div>

        <Link
          to="/login"
          className="mt-8 flex items-center gap-3 text-[16px] font-medium text-[#71717b] transition-colors hover:text-[#09090b]"
        >
          <img
            src="/assets/imgTablerIconSettings.svg"
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0"
          />
          <span>Settings</span>
        </Link>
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

          <div className="flex items-center gap-4 sm:gap-5">
            <button
              type="button"
              className="rounded-md p-1 text-[#09090b] transition-colors hover:bg-[#f4f4f5]"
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
            <button
              type="button"
              className="rounded-md p-1 text-[#09090b] transition-colors hover:bg-[#f4f4f5]"
              aria-label="Notifications"
            >
              <img
                src="/assets/imgTablerIconBell.svg"
                alt=""
                width={20}
                height={20}
                className="size-5"
              />
            </button>
            <Link
              to="/login"
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-[#f4f4f5]"
              title="Account / Switch user"
            >
              <img
                src="/assets/imgRectangle2.png"
                alt="Borjuis Botatuli"
                width={32}
                height={32}
                className="size-8 rounded-full object-cover"
              />
              <span className="hidden text-[14px] font-medium text-[#09090b] sm:inline">
                Borjuis Botatuli
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 bg-white px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
