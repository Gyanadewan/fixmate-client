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
  const { bookings, completedBookings, stats } = useTechnicianData();
  const monthly = getMonthlyEarnings(bookings, 6);
  const maxMonthly = Math.max(...monthly.map((month) => month.total), 1);
  const currentMonthKey = monthly[monthly.length - 1]?.key;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Business"
        title="Earnings"
        description="Track completed revenue, monthly performance, and your full earnings history."
        actions={
          <Link
            href="/dashboard/technician/bookings/completed"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <FaCalendarCheck
              className="h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            Completed bookings
          </Link>
        }
      />

      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-brand-600 to-indigo-600 p-6 text-white shadow-lg shadow-brand-700/20 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-accent-300/20 blur-3xl" />
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-brand-100">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/15">
                <FaWallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm font-medium">Total earnings</p>
            </div>

            <p className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              {formatCurrency(stats.completedRevenue)}
            </p>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-100">
              From {stats.completedBookings} completed booking
              {stats.completedBookings === 1 ? "" : "s"}. Pending and active
              bookings are not included until the work is completed.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[25rem]">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs font-medium text-brand-100">
                This month
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatCurrency(stats.monthlyEarnings)}
              </p>
              <p className="mt-1 text-[11px] text-brand-200">
                Completed revenue
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs font-medium text-brand-100">
                Active pipeline
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatCurrency(stats.activeRevenue)}
              </p>
              <p className="mt-1 text-[11px] text-brand-200">
                {stats.activeBookingCount} active booking
                {stats.activeBookingCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Monthly earnings"
          value={formatCurrency(stats.monthlyEarnings)}
          hint="Completed bookings this month"
          icon={FaMoneyBillWave}
          tone="brand"
        />
        <StatCard
          label="Completed bookings"
          value={stats.completedBookings}
          hint="All-time completed jobs"
          icon={FaCircleCheck}
          tone="emerald"
        />
        <StatCard
          label="Average per booking"
          value={formatCurrency(stats.averageBooking)}
          hint="Across completed bookings"
          icon={FaReceipt}
          tone="violet"
        />
      </div>

      <SectionCard
        title="Completed Booking Revenue"
        description="Revenue recorded from completed bookings over the last six months."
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
              ? Math.max(6, Math.round((month.total / maxMonthly) * 100))
              : 3;
            const isCurrent = month.key === currentMonthKey;

            return (
              <div
                key={month.key}
                className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                title={`${month.label}: ${formatCurrency(month.total)}`}
              >
                <span
                  className={`text-[10px] font-semibold sm:text-xs ${
                    month.total ? "text-slate-600" : "text-slate-300"
                  }`}
                >
                  {month.total ? formatCurrency(month.total) : "—"}
                </span>

                <div className="flex w-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isCurrent
                        ? "bg-linear-to-t from-brand-700 to-brand-400 group-hover:from-brand-800 group-hover:to-brand-500"
                        : month.total
                          ? "bg-slate-200 group-hover:bg-slate-300"
                          : "bg-slate-100"
                    }`}
                    style={{ height: `${height}%` }}
                    aria-hidden="true"
                  />
                </div>

                <span
                  className={`text-[11px] font-medium ${
                    isCurrent ? "text-brand-700" : "text-slate-400"
                  }`}
                >
                  {month.label}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          Only completed bookings count toward earnings. Accepting a request
          does not add revenue until the booking is marked complete.
        </p>
      </SectionCard>

      <SectionCard
        title="Earnings History"
        description="Every completed booking that contributed to your earnings."
        icon={FaReceipt}
        action={
          <span className="text-xs font-medium text-slate-500">
            {completedBookings.length} record
            {completedBookings.length === 1 ? "" : "s"}
          </span>
        }
        bodyClassName="p-0"
      >
        {completedBookings.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={FaReceipt}
              title="No earnings history yet"
              description="Completed bookings will appear here with their revenue."
              action={
                <Link
                  href="/dashboard/technician/bookings/active"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  View active bookings
                  <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
                    <th scope="col" className="px-5 py-3">
                      Date
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Booking
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Service
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Customer
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Amount
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {completedBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(booking.completedAt || booking.date)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-slate-600">
                        {booking.id.toUpperCase()}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[14rem] truncate font-medium text-slate-800">
                          {booking.serviceTitle}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {booking.customer.name}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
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

            <ul className="divide-y divide-slate-100 sm:hidden">
              {completedBookings.map((booking) => (
                <li key={booking.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {booking.serviceTitle}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {booking.customer.name}
                      </p>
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
      </SectionCard>
    </div>
  );
}
