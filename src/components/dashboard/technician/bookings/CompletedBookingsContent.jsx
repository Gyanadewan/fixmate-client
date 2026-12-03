"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaMagnifyingGlass,
  FaMoneyBillWave,
  FaWallet,
} from "react-icons/fa6";

import { UserAvatar } from "@/components/shared/UserMenu";
import {
  formatCurrency,
  formatDate,
} from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";
import StatusBadge from "../ui/StatusBadge";

export default function CompletedBookingsContent() {
  const { completedBookings, stats } = useTechnicianData();
  const [query, setQuery] = useState("");

  const filteredBookings = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return completedBookings;

    return completedBookings.filter((booking) =>
      [
        booking.customer.name,
        booking.customer.email,
        booking.serviceTitle,
        booking.id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [completedBookings, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bookings"
        title="Completed Bookings"
        description="Your finished jobs and the revenue they generated."
        actions={
          <Link
            href="/dashboard/technician/earnings"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <FaWallet className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Earnings
            <FaArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Completed bookings"
          value={stats.completedBookings}
          hint="All time"
          icon={FaCircleCheck}
          tone="emerald"
        />
        <StatCard
          label="Completed revenue"
          value={formatCurrency(stats.completedRevenue)}
          hint="From completed bookings only"
          icon={FaMoneyBillWave}
          tone="brand"
        />
        <StatCard
          label="Average booking value"
          value={formatCurrency(stats.averageBooking)}
          hint="Across completed bookings"
          icon={FaCalendarCheck}
          tone="violet"
        />
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Booking history
            </h2>
            <p className="text-xs text-slate-500">
              {completedBookings.length} completed booking
              {completedBookings.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <FaMagnifyingGlass
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search completed bookings…"
              aria-label="Search completed bookings"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
            />
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={completedBookings.length === 0 ? FaCalendarCheck : FaMagnifyingGlass}
              title={
                completedBookings.length === 0
                  ? "No completed bookings yet"
                  : "No bookings match your search"
              }
              description={
                completedBookings.length === 0
                  ? "Once you finish an active booking, it will appear here with its revenue."
                  : "Try a different customer name, service, or booking ID."
              }
              action={
                completedBookings.length === 0 ? (
                  <Link
                    href="/dashboard/technician/bookings/active"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    View active bookings
                    <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Clear search
                  </button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    <th scope="col" className="px-5 py-3">
                      Customer
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Service
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Completed
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Amount
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar
                            user={{ name: booking.customer.name }}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {booking.customer.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {booking.customer.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="max-w-[16rem] truncate font-medium text-slate-800">
                          {booking.serviceTitle}
                        </p>
                        <p className="text-xs text-slate-400">
                          {booking.id.toUpperCase()}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(booking.completedAt || booking.date)}
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {formatCurrency(booking.amount)}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status="completed" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 md:hidden">
              {filteredBookings.map((booking) => (
                <li key={booking.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar
                        user={{ name: booking.customer.name }}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {booking.customer.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {booking.serviceTitle}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status="completed" />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                    <span className="text-xs text-slate-500">
                      {formatDate(booking.completedAt || booking.date)}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(booking.amount)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
