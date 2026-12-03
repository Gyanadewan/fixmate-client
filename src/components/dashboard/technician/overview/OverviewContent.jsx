"use client";

import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaCirclePlus,
  FaCircleXmark,
  FaClock,
  FaInbox,
  FaScrewdriverWrench,
  FaTrashCan,
  FaUserGear,
  FaWallet,
} from "react-icons/fa6";

import { UserAvatar } from "@/components/shared/UserMenu";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
  getFirstName,
} from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import SectionCard from "../ui/SectionCard";
import StatCard from "../ui/StatCard";
import StatusBadge from "../ui/StatusBadge";

const ACTIVITY_META = {
  booking_request: { icon: FaInbox, tile: "bg-amber-50 text-amber-600" },
  booking_accepted: {
    icon: FaCalendarCheck,
    tile: "bg-brand-50 text-brand-600",
  },
  booking_started: {
    icon: FaScrewdriverWrench,
    tile: "bg-violet-50 text-violet-600",
  },
  booking_completed: {
    icon: FaCircleCheck,
    tile: "bg-emerald-50 text-emerald-600",
  },
  booking_rejected: {
    icon: FaCircleXmark,
    tile: "bg-rose-50 text-rose-600",
  },
  service_submitted: {
    icon: FaCirclePlus,
    tile: "bg-sky-50 text-sky-600",
  },
  service_approved: {
    icon: FaCircleCheck,
    tile: "bg-emerald-50 text-emerald-600",
  },
  service_rejected: {
    icon: FaCircleXmark,
    tile: "bg-rose-50 text-rose-600",
  },
  service_deleted: { icon: FaTrashCan, tile: "bg-slate-100 text-slate-500" },
  profile_updated: { icon: FaUserGear, tile: "bg-violet-50 text-violet-600" },
};

function BookingStatusChart({ stats }) {
  const total = stats.totalBookings;

  if (!total) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        No bookings yet.
      </p>
    );
  }

  const rejected = Math.max(
    0,
    total -
      stats.pendingRequests -
      stats.activeBookingCount -
      stats.completedBookings
  );

  const segments = [
    {
      key: "pending",
      label: "Pending",
      value: stats.pendingRequests,
      color: "#f59e0b",
      dot: "bg-amber-500",
    },
    {
      key: "active",
      label: "Active",
      value: stats.activeBookingCount,
      color: "#3b82f6",
      dot: "bg-brand-500",
    },
    {
      key: "completed",
      label: "Completed",
      value: stats.completedBookings,
      color: "#10b981",
      dot: "bg-emerald-500",
    },
    {
      key: "rejected",
      label: "Rejected",
      value: rejected,
      color: "#f43f5e",
      dot: "bg-rose-500",
    },
  ];

  let cursor = 0;
  const stops = segments
    .map((segment) => {
      const start = cursor;
      cursor += (segment.value / total) * 100;
      return `${segment.color} ${start}% ${cursor}%`;
    })
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center lg:flex-col xl:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <div
          className="h-full w-full rounded-full"
          style={{ background: `conic-gradient(${stops})` }}
          aria-hidden="true"
        />
        <div className="absolute inset-[18px] grid place-items-center rounded-full bg-white text-center shadow-inner">
          <div>
            <p className="text-2xl font-bold tracking-tight text-slate-900">
              {total}
            </p>
            <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Bookings
            </p>
          </div>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-2.5">
        {segments.map((segment) => (
          <li
            key={segment.key}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="flex items-center gap-2 text-slate-600">
              <span
                className={`h-2 w-2 rounded-full ${segment.dot}`}
                aria-hidden="true"
              />
              {segment.label}
            </span>
            <span className="font-semibold text-slate-900">
              {segment.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ServiceApprovalStatus({ stats }) {
  const rows = [
    {
      label: "Approved services",
      value: stats.approvedServices,
      tone: "bg-emerald-500",
      track: "bg-emerald-100",
      note: "Visible to customers",
    },
    {
      label: "Pending review",
      value: stats.pendingServices,
      tone: "bg-amber-500",
      track: "bg-amber-100",
      note: "Awaiting admin action",
    },
    {
      label: "Needs changes",
      value: stats.rejectedServices,
      tone: "bg-rose-500",
      track: "bg-rose-100",
      note: "Private until resubmitted",
    },
  ];

  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const width = stats.totalServices
          ? Math.round((row.value / stats.totalServices) * 100)
          : 0;

        return (
          <div key={row.label}>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-slate-700">{row.label}</span>
              <span className="font-semibold text-slate-900">{row.value}</span>
            </div>

            <div
              className={`mt-1.5 h-2 overflow-hidden rounded-full ${row.track}`}
              role="presentation"
            >
              <div
                className={`h-full rounded-full ${row.tone} transition-all duration-500`}
                style={{ width: `${width}%` }}
              />
            </div>

            <p className="mt-1 text-xs text-slate-400">{row.note}</p>
          </div>
        );
      })}

      <div className="rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-500 ring-1 ring-slate-100 ring-inset">
        Only services approved by an admin are publicly visible to customers.
        Pending and rejected services stay private.
      </div>
    </div>
  );
}

export default function OverviewContent() {
  const {
    profile,
    stats,
    pendingBookings,
    activities,
    services,
  } = useTechnicianData();

  const recentBookings = pendingBookings.slice(0, 4);
  const recentActivities = activities.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${getFirstName(profile.name)}`}
        description="Here is what is happening with your services and bookings today."
        actions={
          <>
            <Link
              href="/dashboard/technician/earnings"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              <FaWallet className="h-4 w-4 text-slate-400" aria-hidden="true" />
              View earnings
            </Link>
            <Link
              href="/dashboard/technician/services/new"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98]"
            >
              <FaCirclePlus className="h-4 w-4" aria-hidden="true" />
              Add new service
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Services"
          value={stats.totalServices}
          hint={`${stats.approvedServices} approved · ${stats.pendingServices} pending`}
          icon={FaScrewdriverWrench}
          tone="brand"
        />
        <StatCard
          label="Pending Services"
          value={stats.pendingServices}
          hint="Waiting for admin review"
          icon={FaClock}
          tone="amber"
        />
        <StatCard
          label="Approved Services"
          value={stats.approvedServices}
          hint="Visible on the public marketplace"
          icon={FaCircleCheck}
          tone="emerald"
        />
        <StatCard
          label="Total Booking Requests"
          value={stats.totalBookings}
          hint={`${stats.pendingRequests} request${
            stats.pendingRequests === 1 ? "" : "s"
          } need a response`}
          icon={FaInbox}
          tone="sky"
        />
        <StatCard
          label="Completed Bookings"
          value={stats.completedBookings}
          hint={`${stats.activeBookingCount} active booking${
            stats.activeBookingCount === 1 ? "" : "s"
          } in progress`}
          icon={FaCalendarCheck}
          tone="violet"
        />
        <StatCard
          label="Total Earnings"
          value={formatCurrency(stats.completedRevenue)}
          hint={`${formatCurrency(stats.monthlyEarnings)} earned this month`}
          icon={FaWallet}
          tone="emerald"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Recent Booking Requests"
          description="Newest requests from customers waiting for your response."
          icon={FaInbox}
          action={
            <Link
              href="/dashboard/technician/bookings/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
            >
              View all
              <FaArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          }
          bodyClassName="p-2 sm:p-3"
        >
          {recentBookings.length === 0 ? (
            <EmptyState
              icon={FaCircleCheck}
              title="No pending requests"
              description="You have responded to every booking request."
              className="m-3 border-none bg-transparent"
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentBookings.map((booking) => (
                <li key={booking.id}>
                  <Link
                    href="/dashboard/technician/bookings/requests"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-slate-50"
                  >
                    <UserAvatar
                      user={{ name: booking.customer.name }}
                      size="sm"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {booking.customer.name}
                        </p>
                        <StatusBadge status={booking.status} />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {booking.serviceTitle}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatDate(booking.date)} ·{" "}
                        {formatTime(booking.time)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(booking.amount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Requested
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Booking Status Overview"
          description="All-time breakdown of your bookings."
          icon={FaCalendarCheck}
        >
          <BookingStatusChart stats={stats} />

          <Link
            href="/dashboard/technician/bookings/active"
            className="mt-5 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Manage active bookings
            <FaArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </SectionCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Recent Activity"
          description="The latest updates across your services and bookings."
          icon={FaClock}
          bodyClassName="p-5 sm:p-6"
        >
          {recentActivities.length === 0 ? (
            <EmptyState
              icon={FaClock}
              title="No activity yet"
              description="Your service and booking updates will appear here."
            />
          ) : (
            <ol className="relative space-y-5 before:absolute before:bottom-1 before:left-[17px] before:top-1 before:w-px before:bg-slate-200">
              {recentActivities.map((activity) => {
                const meta =
                  ACTIVITY_META[activity.kind] ?? ACTIVITY_META.service_deleted;
                const Icon = meta.icon;

                return (
                  <li key={activity.id} className="relative flex gap-3.5">
                    <span
                      className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-4 ring-white ${meta.tile}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-sm font-medium text-slate-900">
                        {activity.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        {activity.description}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatDateTime(activity.at)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </SectionCard>

        <SectionCard
          title="Service Approval Status"
          description={`${services.length} services in your catalogue`}
          icon={FaScrewdriverWrench}
          action={
            <Link
              href="/dashboard/technician/services"
              className="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
            >
              Manage
            </Link>
          }
        >
          <ServiceApprovalStatus stats={stats} />
        </SectionCard>
      </div>
    </div>
  );
}
