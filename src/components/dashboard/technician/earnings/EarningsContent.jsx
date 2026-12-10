
"use client";

import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaMoneyBillWave,
  FaReceipt,
  FaWallet,
} from "react-icons/fa6";

import {
  formatCurrency,
  formatDate,
  getMonthlyEarnings,
} from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import SectionCard from "../ui/SectionCard";
import StatCard from "../ui/StatCard";
import StatusBadge from "../ui/StatusBadge";

export default function EarningsContent() {
  const { bookings = [] } = useTechnicianData();

  // Only successfully paid bookings count as earnings
  const paidBookings = bookings.filter(
    (booking) =>
      booking.status === "completed" &&
      booking.paymentStatus === "paid"
  );

  const now = new Date();

  const monthly = getMonthlyEarnings(paidBookings, 6);

  const maxMonthly = Math.max(
    ...monthly.map((month) => month.total),
    1
  );

  const currentMonthKey = monthly[monthly.length - 1]?.key;

  const completedRevenue = paidBookings.reduce(
    (total, booking) =>
      total + Number(booking.finalAmount ?? booking.amount ?? 0),
    0
  );

  const currentMonthEarnings = paidBookings
    .filter((booking) => {
      const date = new Date(
        booking.paidAt || booking.completedAt || booking.date
      );

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    })
    .reduce(
      (total, booking) =>
        total + Number(booking.finalAmount ?? booking.amount ?? 0),
      0
    );

  const activeBookings = bookings.filter(
    (booking) =>
      ["pending", "accepted", "in_progress"].includes(
        booking.status
      )
  );

  const activeRevenue = activeBookings.reduce(
    (total, booking) =>
      total + Number(booking.finalAmount ?? booking.amount ?? 0),
    0
  );

  const averageBooking = paidBookings.length
    ? completedRevenue / paidBookings.length
    : 0;

  const stats = {
    completedRevenue,
    monthlyEarnings: currentMonthEarnings,
    completedBookings: paidBookings.length,
    averageBooking,
    activeRevenue,
    activeBookingCount: activeBookings.length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Business"
        title="Earnings"
        description="Track successfully paid revenue and your earnings history."
        actions={
          <Link
            href="/dashboard/technician/bookings/completed"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
          >
            <FaCalendarCheck className="h-3.5 w-3.5 text-slate-400" />
            Completed bookings
          </Link>
        }
      />

      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-brand-600 to-indigo-600 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-brand-100">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/15">
                <FaWallet className="h-4 w-4" />
              </span>
              <p className="text-sm font-medium">Total earnings</p>
            </div>

            <p className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              {formatCurrency(stats.completedRevenue)}
            </p>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-100">
              Earnings from {stats.completedBookings} successfully
              paid booking
              {stats.completedBookings === 1 ? "" : "s"}.
              Completed but unpaid bookings are not included.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[25rem]">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-medium text-brand-100">
                This month
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatCurrency(stats.monthlyEarnings)}
              </p>
              <p className="mt-1 text-[11px] text-brand-200">
                Successfully paid
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-xs font-medium text-brand-100">
                Active pipeline
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatCurrency(stats.activeRevenue)}
              </p>
              <p className="mt-1 text-[11px] text-brand-200">
                {stats.activeBookingCount} active bookings
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Monthly earnings"
          value={formatCurrency(stats.monthlyEarnings)}
          hint="Successfully paid this month"
          icon={FaMoneyBillWave}
          tone="brand"
        />

        <StatCard
          label="Paid bookings"
          value={stats.completedBookings}
          hint="All-time successfully paid jobs"
          icon={FaCircleCheck}
          tone="emerald"
        />

        <StatCard
          label="Average per booking"
          value={formatCurrency(stats.averageBooking)}
          hint="Across paid bookings"
          icon={FaReceipt}
          tone="violet"
        />
      </div>

      <SectionCard
        title="Monthly Earnings"
        description="Revenue from successfully paid bookings over the last six months."
        icon={FaMoneyBillWave}
        action={
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 ring-inset">
            {formatCurrency(stats.completedRevenue)} total
          </span>
        }
      >
        <div className="flex h-52 items-end gap-2 sm:gap-4">
          {monthly.map((month) => {
            const height = month.total
              ? Math.max(
                  6,
                  Math.round((month.total / maxMonthly) * 100)
                )
              : 3;

            const isCurrent = month.key === currentMonthKey;

            return (
              <div
                key={month.key}
                className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                title={`${month.label}: ${formatCurrency(month.total)}`}
              >
                <span className="text-[10px] font-semibold text-slate-600 sm:text-xs">
                  {month.total
                    ? formatCurrency(month.total)
                    : "—"}
                </span>

                <div className="flex w-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isCurrent
                        ? "bg-linear-to-t from-brand-700 to-brand-400"
                        : month.total
                          ? "bg-slate-200 group-hover:bg-slate-300"
                          : "bg-slate-100"
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </div>

                <span
                  className={`text-[11px] font-medium ${
                    isCurrent
                      ? "text-brand-700"
                      : "text-slate-400"
                  }`}
                >
                  {month.label}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          Only successfully paid bookings count toward earnings.
          Completing work alone does not add revenue.
        </p>
      </SectionCard>

      <SectionCard
        title="Earnings History"
        description="Bookings that have been successfully paid by customers."
        icon={FaReceipt}
        action={
          <span className="text-xs font-medium text-slate-500">
            {paidBookings.length} records
          </span>
        }
        bodyClassName="p-0"
      >
        {paidBookings.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={FaReceipt}
              title="No paid earnings yet"
              description="Your earnings will appear here after customers successfully complete their payments."
              action={
                <Link
                  href="/dashboard/technician/bookings/completed"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  View completed bookings
                  <FaArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    <th className="px-5 py-3">Date</th>
                    <th className="px-4 py-3">Booking</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paidBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(
                          booking.paidAt ||
                          booking.completedAt ||
                          booking.date
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-slate-600">
                        {booking.id?.toUpperCase()}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="max-w-[14rem] truncate font-medium text-slate-800">
                          {booking.serviceTitle}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600">
                        {booking.customer?.name || "Customer"}
                      </td>

                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                        {formatCurrency(
                          booking.finalAmount ??
                          booking.amount ??
                          0
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status="paid" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 sm:hidden">
              {paidBookings.map((booking) => (
                <li key={booking.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {booking.serviceTitle}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {booking.customer?.name || "Customer"}
                      </p>
                    </div>

                    <StatusBadge status="paid" />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                    <span className="text-xs text-slate-500">
                      {formatDate(
                        booking.paidAt ||
                        booking.completedAt ||
                        booking.date
                      )}
                    </span>

                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(
                        booking.finalAmount ??
                        booking.amount ??
                        0
                      )}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </SectionCard>
    </div>
  );
}
