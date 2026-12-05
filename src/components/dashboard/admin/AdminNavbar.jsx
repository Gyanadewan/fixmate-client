"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaArrowUpRightFromSquare,
  FaBars,
  FaBell,
  FaChevronDown,
  FaRightFromBracket,
  FaShieldHalved,
  FaSpinner,
  FaSquarePollVertical,
} from "react-icons/fa6";

import { RoleBadge, UserAvatar } from "@/components/shared/UserMenu";
import { authClient } from "@/lib/auth-client";

import { useAdminData } from "./AdminDataProvider";

const PAGE_META = {
  "/dashboard/admin": { section: "Administration", title: "Overview" },
  "/dashboard/admin/services": {
    section: "Service management",
    title: "Service approvals",
  },
  "/dashboard/admin/users": { section: "Accounts", title: "Users" },
  "/dashboard/admin/bookings": { section: "Operations", title: "Bookings" },
  "/dashboard/admin/payments": { section: "Finance", title: "Payments" },
};

const menuLinkClass =
  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset";

export default function AdminNavbar({ user, onMenuClick }) {
  const pathname = usePathname();
  const router = useRouter();
  const { stats } = useAdminData();
  const pageMeta =
    PAGE_META[pathname] || { section: "Administration", title: "Dashboard" };

  const [openMenu, setOpenMenu] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const menuAreaRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return undefined;

    function handlePointerDown(event) {
      if (!menuAreaRef.current?.contains(event.target)) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpenMenu(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  const handleSignOut = async () => {
    setOpenMenu(null);
    setSigningOut(true);

    try {
      await authClient.signOut();
    } finally {
      setSigningOut(false);
      router.push("/sign-in");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/5 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
        >
          <FaBars className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            {pageMeta.section}
          </p>
          <p className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {pageMeta.title}
          </p>
        </div>

        <div ref={menuAreaRef} className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/dashboard/admin/services"
            aria-label={`Service approvals${
              stats.pendingServices
                ? `, ${stats.pendingServices} pending`
                : ""
            }`}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <FaBell className="h-[18px] w-[18px]" aria-hidden="true" />
            {stats.pendingServices > 0 && (
              <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                {stats.pendingServices}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((current) =>
                  current === "profile" ? null : "profile"
                )
              }
              aria-expanded={openMenu === "profile"}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-full border border-transparent p-1 pr-1.5 transition-colors hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:pr-2"
            >
              <UserAvatar
                user={{ name: user?.name, image: user?.image }}
                size="sm"
              />
              <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 sm:block">
                {user?.name || "Administrator"}
              </span>
              <FaChevronDown
                className={`hidden h-3 w-3 text-slate-400 transition-transform duration-200 sm:block ${
                  openMenu === "profile" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              role="menu"
              aria-label="Admin account menu"
              className={`absolute right-0 z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 transition-all duration-200 ease-out ${
                openMenu === "profile"
                  ? "visible translate-y-0 scale-100 opacity-100"
                  : "invisible -translate-y-1 scale-95 opacity-0"
              }`}
            >
              <div className="mb-1 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <UserAvatar
                  user={{ name: user?.name, image: user?.image }}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user?.name || "Administrator"}
                  </p>
                  {user?.email && (
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  )}
                  <RoleBadge role="admin" className="mt-1.5" />
                </div>
              </div>

              <Link
                href="/dashboard/admin"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className={menuLinkClass}
              >
                <FaSquarePollVertical
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                Admin overview
              </Link>

              <Link
                href="/"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className={menuLinkClass}
              >
                <FaArrowUpRightFromSquare
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                View public site
              </Link>

              <Link
                href="/dashboard/admin/services"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className={menuLinkClass}
              >
                <FaShieldHalved
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                Review services
              </Link>

              <div className="my-1 h-px bg-slate-100" role="none" />

              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
              >
                {signingOut ? (
                  <FaSpinner
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <FaRightFromBracket
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                )}
                {signingOut ? "Signing out…" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {stats.pendingServices > 0 && (
        <div className="hidden border-t border-amber-100 bg-amber-50/70 px-8 py-1.5 lg:block">
          <p className="mx-auto flex max-w-7xl items-center gap-2 text-xs text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span className="font-semibold">
              {stats.pendingServices} service
              {stats.pendingServices === 1 ? "" : "s"}
            </span>
            <span className="text-amber-700/80">waiting for approval.</span>
            <Link
              href="/dashboard/admin/services"
              className="font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-900"
            >
              Review now
            </Link>
          </p>
        </div>
      )}
    </header>
  );
}
