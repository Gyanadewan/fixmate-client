
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaArrowUpRightFromSquare,
  FaCalendarCheck,
  FaCircleCheck,
  FaCirclePlus,
  FaInbox,
  FaScrewdriverWrench,
  FaShieldHalved,
  FaSquarePollVertical,
  FaWallet,
  FaUserGear,
  FaXmark,
} from "react-icons/fa6";

import Logo from "@/components/shared/Logo";
import { RoleBadge, UserAvatar } from "@/components/shared/UserMenu";
import { useTechnicianData } from "./TechnicianDataProvider";
import { authClient } from "@/lib/auth-client";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      {
        href: "/dashboard/technician",
        label: "Overview",
        icon: FaSquarePollVertical,
        exact: true,
      },
      {
        href: "/dashboard/technician/services",
        label: "My Services",
        icon: FaScrewdriverWrench,
        match: (pathname) =>
          pathname.startsWith("/dashboard/technician/services") &&
          pathname !== "/dashboard/technician/services/new",
      },
      {
        href: "/dashboard/technician/services/new",
        label: "Add New Service",
        icon: FaCirclePlus,
        exact: true,
      },
    ],
  },
  {
    label: "Bookings",
    items: [
      {
        href: "/dashboard/technician/bookings/requests",
        label: "Booking Requests",
        icon: FaInbox,
        badge: "requests",
      },
      {
        href: "/dashboard/technician/bookings/active",
        label: "Active Bookings",
        icon: FaCalendarCheck,
      },
      {
        href: "/dashboard/technician/bookings/completed",
        label: "Completed Bookings",
        icon: FaCircleCheck,
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
        href: "/dashboard/technician/earnings",
        label: "Earnings",
        icon: FaWallet,
      },
      {
        href: "/dashboard/technician/profile",
        label: "Profile Settings",
        icon: FaUserGear,
      },
    ],
  },
];

function isActive(pathname, item) {
  if (item.match) return item.match(pathname);
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function TechnicianSidebar({ user, open, onClose }) {
  const pathname = usePathname();
  const { profile, stats } = useTechnicianData();

  const { data: session } = authClient.useSession();
  const loggedInUser = session?.user;

  useEffect(() => {
    onClose?.();
    // Close the mobile drawer whenever the route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const badgeValue = (badge) => {
    if (badge === "requests") return stats.pendingRequests;
    return 0;
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <aside
        aria-label="Technician dashboard navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? "translate-x-0 shadow-2xl shadow-slate-950/20" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <Logo href="/" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
          >
            <FaXmark className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="shrink-0 border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-brand-50 to-slate-50 p-3 ring-1 ring-brand-100/70">
            <UserAvatar
              user={{
                name: loggedInUser?.name,
                image: loggedInUser?.image,
              }}
              size="sm"
              className="ring-white"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {loggedInUser?.name || "Technician"}
              </p>
              <RoleBadge role={user?.role || "technician"} className="mt-1" />
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Dashboard">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                {group.label}
              </p>

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(pathname, item);
                  const Icon = item.icon;
                  const count = item.badge ? badgeValue(item.badge) : 0;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 ${
                          active
                            ? "bg-linear-to-r from-brand-600 to-brand-500 text-white shadow-sm shadow-brand-600/25"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active
                              ? "text-white"
                              : "text-slate-400 group-hover:text-brand-600"
                          }`}
                          aria-hidden="true"
                        />

                        <span className="flex-1 truncate">{item.label}</span>

                        {count > 0 && (
                          <span
                            className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-bold ${
                              active
                                ? "bg-white/20 text-white"
                                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200 ring-inset"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 p-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-brand-600 ring-1 ring-slate-200">
                <FaShieldHalved className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-slate-900">
                Admin approval
              </p>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Your services become visible to customers only after admin
              approval.
            </p>

            <Link
              href="/dashboard/technician/services/new"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
            >
              Submit a service
              <FaArrowUpRightFromSquare className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
