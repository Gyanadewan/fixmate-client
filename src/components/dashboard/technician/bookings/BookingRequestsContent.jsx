"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCheck,
  FaCircleCheck,
  FaCircleInfo,
  FaInbox,
  FaMoneyBillWave,
  FaXmark,
} from "react-icons/fa6";

import { formatCurrency } from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import BookingCard from "./BookingCard";
import ConfirmDialog from "../ui/ConfirmDialog";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";

export default function BookingRequestsContent() {
  const {
    pendingBookings,
    stats,
    acceptBooking,
    rejectBooking,
  } = useTechnicianData();
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [notice, setNotice] = useState("");

  const handleAccept = (booking) => {
    acceptBooking(booking.id);
    setNotice(
      `Booking accepted for ${booking.customer.name}. It has moved to Active Bookings.`
    );
  };

  const handleReject = () => {
    if (!rejectingBooking) return;

    rejectBooking(rejectingBooking.id);
    setNotice(
      `The booking request from ${rejectingBooking.customer.name} was declined.`
    );
    setRejectingBooking(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bookings"
        title="Booking Requests"
        description="Review incoming requests, check the customer and service details, then accept or decline."
        actions={
          <Link
            href="/dashboard/technician/bookings/active"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Active bookings
            <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <FaCircleCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{notice}</span>
            <Link
              href="/dashboard/technician/bookings/active"
              className="font-semibold underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900"
            >
              View active bookings
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending requests"
          value={stats.pendingRequests}
          hint="Waiting for your response"
          icon={FaInbox}
          tone="amber"
        />
        <StatCard
          label="Requested value"
          value={formatCurrency(stats.pendingRevenue)}
          hint="If every request is accepted"
          icon={FaMoneyBillWave}
          tone="brand"
        />
        <StatCard
          label="Active bookings"
          value={stats.activeBookingCount}
          hint="Accepted or in progress"
          icon={FaCalendarCheck}
          tone="violet"
        />
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 px-4 py-3">
        <p className="flex items-start gap-2 text-sm leading-relaxed text-amber-900">
          <FaCircleInfo
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          Accepting a request moves it to Active Bookings. Declining removes it
          from your queue. Customers are notified when you respond.
        </p>
      </div>

      {pendingBookings.length === 0 ? (
        <EmptyState
          icon={FaCircleCheck}
          title="You're all caught up"
          description="There are no new booking requests waiting for a response."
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
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {pendingBookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking}>
              <button
                type="button"
                onClick={() => setRejectingBooking(booking)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
              >
                <FaXmark className="h-3.5 w-3.5" aria-hidden="true" />
                Reject
              </button>

              <button
                type="button"
                onClick={() => handleAccept(booking)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                <FaCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Accept request
              </button>
            </BookingCard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(rejectingBooking)}
        onClose={() => setRejectingBooking(null)}
        onConfirm={handleReject}
        title="Decline this booking request?"
        description={
          rejectingBooking
            ? `The request from ${rejectingBooking.customer.name} for “${rejectingBooking.serviceTitle}” will be declined. This cannot be undone, but the customer can send a new request.`
            : ""
        }
        confirmLabel="Decline request"
        cancelLabel="Keep request"
      />
    </div>
  );
}
