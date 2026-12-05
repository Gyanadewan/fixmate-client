"use client";

import { useMemo, useState } from "react";
import {
  FaCircleInfo,
  FaMagnifyingGlass,
  FaWallet,
} from "react-icons/fa6";

import { formatCurrency, formatDate } from "@/lib/technician/utils";

import { useAdminData } from "../AdminDataProvider";
import AdminErrorNotice from "../AdminErrorNotice";
import EmptyState from "../../technician/ui/EmptyState";
import PageHeader from "../../technician/ui/PageHeader";
import StatCard from "../../technician/ui/StatCard";
import StatusBadge from "../../technician/ui/StatusBadge";

function paymentLabel(paymentStatus) {
  if (!paymentStatus) return "Not recorded";
  return paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1);
}

export default function AdminPaymentsContent() {
  const { payments, loading, error, refresh } = useAdminData();

  const [search, setSearch] = useState("");

  const summary = useMemo(() => {
    const totalBilled = payments.reduce(
      (total, payment) => total + payment.amount,
      0
    );
    const markedPaid = payments
      .filter(
        (payment) => String(payment.paymentStatus).toLowerCase() === "paid"
      )
      .reduce((total, payment) => total + payment.amount, 0);
    const recorded = payments.filter((payment) => payment.paymentStatus).length;

    return { totalBilled, markedPaid, recorded };
  }, [payments]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return payments;

    return payments.filter((payment) =>
      [
        payment.serviceTitle,
        payment.customerName,
        payment.technicianName,
        payment.bookingStatus,
        payment.paymentStatus,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [payments, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance"
        title="Payments"
        description="Review the monetary value recorded against platform bookings."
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total billed"
          value={formatCurrency(summary.totalBilled)}
          hint={`${payments.length} booking transaction${
            payments.length === 1 ? "" : "s"
          }`}
          icon={FaWallet}
          tone="brand"
        />
        <StatCard
          label="Marked as paid"
          value={formatCurrency(summary.markedPaid)}
          hint="Only bookings with paymentStatus = paid"
          icon={FaWallet}
          tone="emerald"
        />
        <StatCard
          label="Payment status recorded"
          value={`${summary.recorded}/${payments.length}`}
          hint="Transactions with an explicit payment status"
          icon={FaWallet}
          tone="amber"
        />
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-sm text-brand-800">
        <FaCircleInfo
          className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          FixMate does not currently store a separate payments collection.
          Amounts below come directly from booking documents. A transaction is
          only shown as paid when the booking contains{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs font-semibold">
            paymentStatus: &quot;paid&quot;
          </code>
          .
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5">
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
            aria-label="Search payments"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaWallet}
          title="No payment records"
          description={
            payments.length === 0
              ? "Booking amounts will appear here once customers start booking services."
              : "Try a different search term."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
          <ul className="divide-y divide-slate-100">
            {filtered.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {payment.serviceTitle}
                    </p>
                    <StatusBadge status={payment.bookingStatus} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {payment.customerName} · {payment.technicianName} ·{" "}
                    {formatDate(payment.date)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <div className="text-right">
                    <p className="text-[11px] font-medium text-slate-400">
                      Payment
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {paymentLabel(payment.paymentStatus)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatCurrency(payment.amount)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
