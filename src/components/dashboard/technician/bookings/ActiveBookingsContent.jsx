"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaCircleInfo,
  FaInbox,
  FaMoneyBillWave,
  FaPlay,
  FaScrewdriverWrench,
} from "react-icons/fa6";

import { formatCurrency } from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import BookingCard from "./BookingCard";
import ConfirmDialog from "../ui/ConfirmDialog";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";

export default function ActiveBookingsContent() {
  const { activeBookings, stats, startBooking, completeBooking } =
    useTechnicianData();
  const [completingBooking, setCompletingBooking] = useState(null);
  const [notice, setNotice] = useState("");

  const inProgressCount = activeBookings.filter(
    (booking) => booking.status === "in_progress"
  ).length;

  const handleStart = (booking) => {
    startBooking(booking.id);
    setNotice(
      `Job started for ${booking.customer.name}. Mark it completed once the work is finished.`
    );
  };

  const handleComplete = () => {
    if (!completingBooking) return;

    completeBooking(completingBooking.id);
    setNotice(
      `Booking completed for ${completingBooking.customer.name}. ${formatCurrency(
        completingBooking.amount
      )} was added to your earnings.`
    );
    setCompletingBooking(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bookings"
        title="Active Bookings"
        description="Jobs you have accepted. Mark a booking as completed once the work is finished."
        actions={
          <Link
            href="/dashboard/technician/bookings/requests"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <FaInbox className="h-3.5 w-3.5" aria-hidden="true" />
            Booking requests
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
              href="/dashboard/technician/earnings"
              className="font-semibold underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900"
            >
              View earnings
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active bookings"
          value={stats.activeBookingCount}
          hint="Accepted or in progress"
          icon={FaCalendarCheck}
          tone="brand"
        />
        <StatCard
          label="Active value"
          value={formatCurrency(stats.activeRevenue)}
          hint="Revenue once completed"
          icon={FaMoneyBillWave}
          tone="emerald"
        />
        <StatCard
          label="In progress"
          value={inProgressCount}
          hint="Work currently underway"
          icon={FaScrewdriverWrench}
          tone="violet"
        />
      </div>

      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3">
        <p className="flex items-start gap-2 text-sm leading-relaxed text-brand-900">
          <FaCircleInfo
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
            aria-hidden="true"
          />
          Completing a booking moves it to your history and adds the booking
          amount to completed revenue. Only complete a job after the customer
          confirms the work is done.
        </p>
      </div>

      {activeBookings.length === 0 ? (
        <EmptyState
          icon={FaCalendarCheck}
          title="No active bookings"
          description="Accepted booking requests will appear here so you can track the job and mark it complete."
          action={
            <Link
              href="/dashboard/technician/bookings/requests"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Review booking requests
              <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {activeBookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking}>
              {booking.status === "accepted" ? (
                <button
                  type="button"
                  onClick={() => handleStart(booking)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  <FaPlay className="h-3 w-3" aria-hidden="true" />
                  Start job
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCompletingBooking(booking)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/25 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  <FaCircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark as completed
                </button>
              )}
            </BookingCard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(completingBooking)}
        onClose={() => setCompletingBooking(null)}
        onConfirm={handleComplete}
        title="Mark this booking as completed?"
        description={
          completingBooking
            ? `The booking for ${completingBooking.customer.name} will move to your completed history and ${formatCurrency(
                completingBooking.amount
              )} will be added to your completed revenue.`
            : ""
        }
        confirmLabel="Mark completed"
        cancelLabel="Not yet"
        tone="brand"
      />
    </div>
  );
}
