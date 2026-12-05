"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  FaCalendarCheck,
  FaCircleCheck,
  FaCircleXmark,
  FaMagnifyingGlass,
  FaPlay,
  FaSpinner,
  FaUser,
} from "react-icons/fa6";

import {
  formatCurrency,
  formatDate,
  formatTime,
} from "@/lib/technician/utils";

import { useAdminData } from "../AdminDataProvider";
import AdminErrorNotice from "../AdminErrorNotice";
import EmptyState from "../../technician/ui/EmptyState";
import PageHeader from "../../technician/ui/PageHeader";
import StatusBadge from "../../technician/ui/StatusBadge";

const STATUS_FILTERS = [
  { value: "all", label: "All bookings" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const ACTIONS = {
  pending: [
    { status: "accepted", label: "Accept", tone: "brand", icon: FaCircleCheck },
    { status: "rejected", label: "Reject", tone: "danger", icon: FaCircleXmark },
  ],
  accepted: [
    { status: "in_progress", label: "Start job", tone: "brand", icon: FaPlay },
    { status: "cancelled", label: "Cancel", tone: "neutral", icon: FaCircleXmark },
  ],
  in_progress: [
    { status: "completed", label: "Complete", tone: "success", icon: FaCircleCheck },
    { status: "cancelled", label: "Cancel", tone: "neutral", icon: FaCircleXmark },
  ],
};

const TONE_CLASS = {
  brand:
    "bg-brand-600 text-white shadow-sm shadow-brand-600/25 hover:bg-brand-700 focus-visible:ring-brand-500",
  success:
    "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700 focus-visible:ring-emerald-500",
  danger:
    "border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 focus-visible:ring-rose-500",
  neutral:
    "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus-visible:ring-slate-400",
};

export default function AdminBookingsContent() {
  const { bookings, loading, error, updateBookingStatus, refresh } =
    useAdminData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyAction, setBusyAction] = useState("");

  const counts = useMemo(() => {
    const result = { all: bookings.length };

    STATUS_FILTERS.forEach((item) => {
      if (item.value !== "all") result[item.value] = 0;
    });

    bookings.forEach((booking) => {
      const status = booking.status || "pending";
      if (result[status] !== undefined) result[status] += 1;
    });

    return result;
  }, [bookings]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      if (filter !== "all" && booking.status !== filter) return false;
      if (!term) return true;

      return [
        booking.serviceTitle,
        booking.customer?.name,
        booking.customer?.email,
        booking.technicianName,
        booking.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [bookings, filter, search]);

  async function handleStatus(booking, status, label) {
    const key = `${booking.id}:${status}`;
    setBusyAction(key);

    try {
      await updateBookingStatus(booking.id, status);
      toast.success(`Booking ${label.toLowerCase()} successfully.`);
    } catch (error) {
      toast.error(error.message || "Failed to update the booking.");
    } finally {
      setBusyAction("");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Bookings"
        description="Monitor every booking request and move jobs through the repair workflow."
        actions={
          <button
            type="button"
            onClick={refresh}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            Refresh
          </button>
        }
      />

      <AdminErrorNotice message={error} />

      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5">
        <div className="relative">
          <FaMagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by service, customer, technician, or status"
            aria-label="Search bookings"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  active
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-600/25"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20" : "bg-white text-slate-500"
                  }`}
                >
                  {counts[item.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaCalendarCheck}
          title="No bookings found"
          description={
            bookings.length === 0
              ? "Customer bookings created from the public services page will appear here."
              : "Try a different search or status filter."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
          <ul className="divide-y divide-slate-100">
            {filtered.map((booking) => {
              const actions = ACTIONS[booking.status] || [];

              return (
                <li
                  key={booking.id}
                  className="flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {booking.serviceTitle || "Service"}
                      </p>
                      <StatusBadge status={booking.status} />
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <FaUser className="h-3 w-3" aria-hidden="true" />
                        {booking.customer?.name || "Customer"}
                        {booking.customer?.email
                          ? ` · ${booking.customer.email}`
                          : ""}
                      </span>
                      <span>
                        Technician: {booking.technicianName || "Unassigned"}
                      </span>
                      <span>
                        {formatDate(booking.date || booking.createdAt)}
                        {booking.time ? ` · ${formatTime(booking.time)}` : ""}
                      </span>
                    </div>

                    {booking.address && (
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {booking.address}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="mr-1 text-sm font-bold text-slate-900">
                      {formatCurrency(booking.amount)}
                    </span>

                    {actions.map((action) => {
                      const Icon = action.icon;
                      const key = `${booking.id}:${action.status}`;
                      const busy = busyAction === key;
                      const disabled = Boolean(busyAction);

                      return (
                        <button
                          key={action.status}
                          type="button"
                          onClick={() =>
                            handleStatus(booking, action.status, action.label)
                          }
                          disabled={disabled}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${TONE_CLASS[action.tone]}`}
                        >
                          {busy ? (
                            <FaSpinner
                              className="h-3 w-3 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Icon className="h-3 w-3" aria-hidden="true" />
                          )}
                          {action.label}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
