"use client";

import {
  FaCalendarDays,
  FaClock,
  FaEnvelope,
  FaLocationDot,
  FaPhone,
} from "react-icons/fa6";

import { UserAvatar } from "@/components/shared/UserMenu";
import {
  formatCurrency,
  formatDate,
  formatTime,
} from "@/lib/technician/utils";

import StatusBadge from "../ui/StatusBadge";

export default function BookingCard({ booking, children }) {
  const { customer } = booking;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5 transition-all duration-200 hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/10">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar user={{ name: customer.name }} size="sm" />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {customer.name}
            </p>
            <p className="truncate text-xs text-slate-500">
              Booking {booking.id.toUpperCase()}
            </p>
          </div>
        </div>

        <StatusBadge status={booking.status} />
      </div>

      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
        <p className="text-sm font-semibold text-slate-900">
          {booking.serviceTitle}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <FaCalendarDays
              className="h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            {formatDate(booking.date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FaClock
              className="h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            {formatTime(booking.time)}
          </span>
        </div>

        <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-600">
          <FaLocationDot
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          {customer.address}
        </p>
      </div>

      {booking.notes && (
        <p className="mt-3 rounded-xl bg-white px-1 text-xs leading-relaxed text-slate-500">
          <span className="font-medium text-slate-700">Note: </span>
          {booking.notes}
        </p>
      )}

      <div className="mt-3 space-y-1.5 text-xs text-slate-500">
        <a
          href={`tel:${customer.phone.replace(/\s+/g, "")}`}
          className="flex items-center gap-1.5 transition-colors hover:text-brand-600"
        >
          <FaPhone className="h-3 w-3 text-slate-400" aria-hidden="true" />
          {customer.phone}
        </a>
        <a
          href={`mailto:${customer.email}`}
          className="flex items-center gap-1.5 break-all transition-colors hover:text-brand-600"
        >
          <FaEnvelope className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
          {customer.email}
        </a>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Booking value
          </p>
          <p className="text-lg font-bold tracking-tight text-slate-900">
            {formatCurrency(booking.amount)}
          </p>
        </div>

        {children && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            {children}
          </div>
        )}
      </div>
    </article>
  );
}
