"use client";

import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaClock,
  FaScrewdriverWrench,
  FaUserShield,
  FaUsers,
  FaWallet,
} from "react-icons/fa6";

import { formatCurrency, formatDate } from "@/lib/technician/utils";

import { useAdminData } from "../AdminDataProvider";
import EmptyState from "../../technician/ui/EmptyState";
import PageHeader from "../../technician/ui/PageHeader";
import SectionCard from "../../technician/ui/SectionCard";
import StatCard from "../../technician/ui/StatCard";
import StatusBadge from "../../technician/ui/StatusBadge";

const ROLE_META = [
  { key: "customer", label: "Customers", color: "bg-brand-500" },
  { key: "technician", label: "Technicians", color: "bg-accent-500" },
  { key: "admin", label: "Admins", color: "bg-violet-500" },
];

export default function AdminOverviewContent() {
  const { services, users, bookings, stats, loading, error } = useAdminData();

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <div className="h-20 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h2 className="text-base font-semibold text-rose-900">
          Could not load the dashboard
        </h2>
        <p className="mt-1 text-sm text-rose-700">{error}</p>
      </div>
    );
  }

  const pendingServices = services
    .filter((service) => service.status === "pending")
    .slice(0, 5);

  const recentBookings = bookings.slice(0, 5);

  const roleTotal = Math.max(stats.totalUsers, 1);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Platform overview"
        description="Monitor the FixMate marketplace and keep service approvals moving."
        actions={
          <Link
            href="/dashboard/admin/services"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <FaScrewdriverWrench className="h-4 w-4" aria-hidden="true" />
            Review services
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total users"
          value={stats.totalUsers}
          hint={`${stats.customer} customers · ${stats.technician} technicians`}
          icon={FaUsers}
          tone="brand"
        />
        <StatCard
          label="Services listed"
          value={stats.totalServices}
          hint={`${stats.approvedServices} approved · ${stats.rejectedServices} rejected`}
          icon={FaScrewdriverWrench}
          tone="sky"
        />
        <StatCard
          label="Pending approvals"
          value={stats.pendingServices}
          hint={
            stats.pendingServices
              ? "Services waiting for admin review"
              : "Approval queue is clear"
          }
          icon={FaClock}
          tone="amber"
        />
        <StatCard
          label="Total bookings"
          value={stats.totalBookings}
          hint={`${stats.pendingBookings} pending · ${stats.completedBookings} completed`}
          icon={FaCalendarCheck}
          tone="violet"
        />
        <StatCard
          label="Completed booking value"
          value={formatCurrency(stats.completedValue)}
          hint="Based on completed booking amounts"
          icon={FaWallet}
          tone="emerald"
        />
        <StatCard
          label="Admin accounts"
          value={stats.admin}
          hint="Users with the admin role"
          icon={FaUserShield}
          tone="rose"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
        <SectionCard
          title="Services awaiting review"
          description="Approved services become visible on the public marketplace."
          icon={FaScrewdriverWrench}
          action={
            <Link
              href="/dashboard/admin/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
            >
              Open approvals
              <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
          bodyClassName="p-0"
        >
          {pendingServices.length === 0 ? (
            <div className="p-5 sm:p-6">
              <EmptyState
                icon={FaCircleCheck}
                title="No services waiting for review"
                description="New technician submissions will appear here for approval."
              />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendingServices.map((service) => (
                <li
                  key={service.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {service.title}
                      </p>
                      <StatusBadge status={service.status} kind="service" />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {service.category} · {service.technicianName} ·{" "}
                      {formatDate(service.submittedAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(service.price)}
                    </span>
                    <Link
                      href="/dashboard/admin/services"
                      className="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
                    >
                      Review
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="User roles"
          description="Current account distribution."
          icon={FaUsers}
        >
          <div className="space-y-4">
            {ROLE_META.map((role) => {
              const count = stats[role.key] || 0;
              const width = Math.round((count / roleTotal) * 100);

              return (
                <div key={role.key}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {role.label}
                    </span>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${role.color}`}
                      style={{ width: `${Math.max(width, count ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-xs leading-relaxed text-slate-500">
              Only accounts with the <strong>admin</strong> role can open this
              dashboard. Role changes are available on the Users page.
            </p>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Recent bookings"
        description="The latest service requests across the platform."
        icon={FaCalendarCheck}
        action={
          <Link
            href="/dashboard/admin/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
          >
            View all bookings
            <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
        bodyClassName="p-0"
      >
        {recentBookings.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={FaCalendarCheck}
              title="No bookings yet"
              description="Customer booking requests will appear here as soon as they are created."
            />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentBookings.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {booking.serviceTitle || "Service"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {booking.customer?.name || "Customer"} ·{" "}
                    {booking.technicianName || "Technician"} ·{" "}
                    {formatDate(booking.date || booking.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatCurrency(booking.amount)}
                  </span>
                  <StatusBadge status={booking.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
