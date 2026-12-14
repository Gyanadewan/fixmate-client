
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaBars,
  FaBell,
  FaCalendarDays,
  FaChevronDown,
  FaCircleCheck,
  FaRightFromBracket,
  FaScrewdriverWrench,
  FaSpinner,
  FaSquarePollVertical,
  FaUserGear,
} from "react-icons/fa6";

import { RoleBadge, UserAvatar } from "@/components/shared/UserMenu";
import { authClient } from "@/lib/auth-client";
import { formatDate, formatTime } from "@/lib/technician/utils";
import { useTechnicianData } from "./TechnicianDataProvider";

const PAGE_META = {
  "/dashboard/technician": {
    section: "Technician dashboard",
    title: "Overview",
  },
  "/dashboard/technician/services": {
    section: "Service management",
    title: "My Services",
  },
  "/dashboard/technician/services/new": {
    section: "Service management",
    title: "Add New Service",
  },
  "/dashboard/technician/bookings/requests": {
    section: "Bookings",
    title: "Booking Requests",
  },
  "/dashboard/technician/bookings/active": {
    section: "Bookings",
    title: "Active Bookings",
  },
  "/dashboard/technician/bookings/completed": {
    section: "Bookings",
    title: "Completed Bookings",
  },
  "/dashboard/technician/earnings": {
    section: "Business",
    title: "Earnings",
  },
  "/dashboard/technician/profile": {
    section: "Account",
    title: "Profile Settings",
  },
};

function resolvePageMeta(pathname) {
  if (PAGE_META[pathname]) return PAGE_META[pathname];

  if (/^\/dashboard\/technician\/services\/[^/]+\/edit$/.test(pathname)) {
    return { section: "Service management", title: "Edit Service" };
  }

  return { section: "Technician dashboard", title: "Dashboard" };
}

const menuLinkClass =
  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset";

export default function TechnicianNavbar({ user, onMenuClick }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const loggedInUser = session?.user;

  const { profile, pendingBookings, stats } = useTechnicianData();
  const pageMeta = resolvePageMeta(pathname);

  const [openMenu, setOpenMenu] = useState(null);
  const [readIds, setReadIds] = useState([]);
  const [signingOut, setSigningOut] = useState(false);
  const menuAreaRef = useRef(null);

  const unreadBookings = pendingBookings.filter(
    (booking) => !readIds.includes(booking.id)
  );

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

  const toggleMenu = (menu) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  const markAllRead = () => {
    setReadIds(pendingBookings.map((booking) => booking.id));
  };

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
          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("notifications")}
              aria-expanded={openMenu === "notifications"}
              aria-haspopup="menu"
              aria-label={`Notifications${
                unreadBookings.length
                  ? `, ${unreadBookings.length} unread`
                  : ""
              }`}
              className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <FaBell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadBookings.length > 0 && (
                <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadBookings.length}
                </span>
              )}
            </button>

            <div
              role="menu"
              aria-label="Notifications"
              className={`absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 transition-all duration-200 ease-out ${
                openMenu === "notifications"
                  ? "visible translate-y-0 scale-100 opacity-100"
                  : "invisible -translate-y-1 scale-95 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Notifications
                  </p>
                  <p className="text-xs text-slate-500">
                    {unreadBookings.length > 0
                      ? `${unreadBookings.length} new booking request${
                          unreadBookings.length === 1 ? "" : "s"
                        }`
                      : "You're all caught up"}
                  </p>
                </div>

                {unreadBookings.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="shrink-0 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto p-1.5">
                {pendingBookings.length === 0 ? (
                  <div className="flex flex-col items-center px-4 py-8 text-center">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                      <FaCircleCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      No new requests
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      New customer bookings will appear here.
                    </p>
                  </div>
                ) : (
                  pendingBookings.slice(0, 4).map((booking) => {
                    const unread = !readIds.includes(booking.id);

                    return (
                      <Link
                        key={booking.id}
                        href="/dashboard/technician/bookings/requests"
                        role="menuitem"
                        onClick={() => {
                          setReadIds((previous) =>
                            previous.includes(booking.id)
                              ? previous
                              : [...previous, booking.id]
                          );
                          setOpenMenu(null);
                        }}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset"
                      >
                        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                          <FaCalendarDays
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-900">
                              {booking.customer.name}
                            </span>
                            {unread && (
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"
                                aria-label="Unread"
                              />
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">
                            {booking.serviceTitle}
                          </span>
                          <span className="mt-1 block text-[11px] font-medium text-slate-400">
                            {formatDate(booking.date)} ·{" "}
                            {formatTime(booking.time)}
                          </span>
                        </span>
                      </Link>
                    );
                  })
                )}
              </div>

              <Link
                href="/dashboard/technician/bookings/requests"
                onClick={() => setOpenMenu(null)}
                className="flex items-center justify-center border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
              >
                View all booking requests
              </Link>
            </div>
          </div>

          <span
            className="mx-1 hidden h-8 w-px bg-slate-200 sm:block"
            aria-hidden="true"
          />

          {/* Profile dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("profile")}
              aria-expanded={openMenu === "profile"}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-full border border-transparent p-1 pr-1.5 transition-colors hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:pr-2"
            >
              <UserAvatar
                user={{
                  name: loggedInUser?.name,
                  image: loggedInUser?.image,
                }}
                size="sm"
              />
              <span className="hidden max-w-28 truncate text-sm font-semibold text-slate-700 sm:block">
                {loggedInUser?.name || "Technician"}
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
              aria-label="Technician account menu"
              className={`absolute right-0 z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 transition-all duration-200 ease-out ${
                openMenu === "profile"
                  ? "visible translate-y-0 scale-100 opacity-100"
                  : "invisible -translate-y-1 scale-95 opacity-0"
              }`}
            >
              <div className="mb-1 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <UserAvatar
                  user={{
                    name: loggedInUser?.name,
                    image: loggedInUser?.image,
                  }}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {loggedInUser?.name || "Technician"}
                  </p>
                  {loggedInUser?.email && (
                    <p className="truncate text-xs text-slate-500">
                      {loggedInUser.email}
                    </p>
                  )}
                  <RoleBadge
                    role={loggedInUser?.role || "technician"}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <Link
                href="/dashboard/technician"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className={menuLinkClass}
              >
                <FaSquarePollVertical
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                Dashboard overview
              </Link>

              <Link
                href="/dashboard/technician/services"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className={menuLinkClass}
              >
                <FaScrewdriverWrench
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                My services
              </Link>

              <Link
                href="/dashboard/technician/profile"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className={menuLinkClass}
              >
                <FaUserGear
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                Profile settings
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

      {/* Compact pending-request strip, visible only on large screens. */}
      {stats.pendingRequests > 0 && (
        <div className="hidden border-t border-amber-100 bg-amber-50/70 px-8 py-1.5 lg:block">
          <p className="mx-auto flex max-w-7xl items-center gap-2 text-xs text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span className="font-semibold">
              {stats.pendingRequests} booking request
              {stats.pendingRequests === 1 ? "" : "s"}
            </span>
            <span className="text-amber-700/80">
              waiting for your response.
            </span>
            <Link
              href="/dashboard/technician/bookings/requests"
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
