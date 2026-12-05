"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaSpinner,
} from "react-icons/fa6";

import Modal from "@/components/dashboard/technician/ui/Modal";
import {
  FormField,
  Input,
  Textarea,
} from "@/components/dashboard/technician/ui/FormControls";
import { useSession } from "@/lib/auth-client";
import { formatCurrency } from "@/lib/technician/utils";

const buttonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2";

const disabledClass =
  "inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-5 text-sm font-semibold text-slate-500";

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function BookNowButton({ service }) {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = user?.role ? String(user.role).toLowerCase() : "";

  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({
    date: todayValue(),
    time: "09:00",
    address: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({ ...previous, [name]: value }));

    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    }
  }

  function validate() {
    const nextErrors = {};

    if (!values.date) {
      nextErrors.date = "Please choose a date.";
    } else if (values.date < todayValue()) {
      nextErrors.date = "Please choose today or a future date.";
    }

    if (!values.time) nextErrors.time = "Please choose a time.";

    if (values.address.trim().length < 5) {
      nextErrors.address = "Please enter the full service address.";
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          serviceId: service.id,
          date: values.date,
          time: values.time,
          address: values.address.trim(),
          notes: values.notes.trim(),
        }),
      });

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(data?.error || "Unable to create the booking.");
      }

      toast.success("Booking request sent to the technician.");
      setSuccess(data?.booking || { id: "" });
      setOpen(false);
      setValues({
        date: todayValue(),
        time: "09:00",
        address: "",
        notes: "",
      });
    } catch (error) {
      toast.error(error.message || "Unable to create the booking.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <button type="button" disabled className={disabledClass}>
        <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
        Checking your account…
      </button>
    );
  }

  if (!user) {
    return (
      <div className="space-y-2">
        <Link href="/sign-in" className={buttonClass}>
          <FaCalendarCheck className="h-4 w-4" aria-hidden="true" />
          Book Now
          <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <p className="text-center text-xs leading-relaxed text-slate-500">
          Sign in with a customer account to complete your booking.
        </p>
      </div>
    );
  }

  if (role !== "customer") {
    return (
      <div className="space-y-2">
        <button type="button" disabled className={disabledClass}>
          <FaCalendarCheck className="h-4 w-4" aria-hidden="true" />
          Book Now
        </button>
        <p className="text-center text-xs leading-relaxed text-slate-500">
          Only customer accounts can book services. Sign in with a customer
          account to continue.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <FaCircleCheck className="h-4 w-4" aria-hidden="true" />
            Booking request sent
          </p>
          <p className="mt-1 text-xs leading-relaxed text-emerald-700">
            The technician will review your request
            {success.id ? ` (ref ${String(success.id).slice(-6)})` : ""}. You can
            track it from your customer dashboard.
          </p>
          <Link
            href="/dashboard/customer/my-bookings"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 underline underline-offset-2"
          >
            View my bookings
            <FaArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => {
          setSuccess(null);
          setOpen(true);
        }}
        className={buttonClass}
      >
        <FaCalendarCheck className="h-4 w-4" aria-hidden="true" />
        Book Now
        <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <p className="text-center text-xs text-slate-500">
        Starting from{" "}
        <strong className="text-slate-700">
          {formatCurrency(service.price)}
        </strong>
      </p>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Book this service"
        description={`Send a booking request for "${service.title}".`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="book-service-form"
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <FaSpinner className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FaCalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {submitting ? "Sending…" : "Send booking request"}
            </button>
          </>
        }
      >
        <form id="book-service-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">Service</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900">
                {service.title}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {formatCurrency(service.price)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="booking-date"
              label="Preferred date"
              required
              error={errors.date}
            >
              <Input
                id="booking-date"
                name="date"
                type="date"
                min={todayValue()}
                value={values.date}
                onChange={handleChange}
                error={errors.date}
              />
            </FormField>

            <FormField
              id="booking-time"
              label="Preferred time"
              required
              error={errors.time}
            >
              <Input
                id="booking-time"
                name="time"
                type="time"
                value={values.time}
                onChange={handleChange}
                error={errors.time}
              />
            </FormField>
          </div>

          <FormField
            id="booking-address"
            label="Service address"
            required
            error={errors.address}
          >
            <Input
              id="booking-address"
              name="address"
              type="text"
              placeholder="House, street, area, city"
              value={values.address}
              onChange={handleChange}
              error={errors.address}
            />
          </FormField>

          <FormField
            id="booking-notes"
            label="Problem details"
            hint={`${values.notes.length}/1000`}
          >
            <Textarea
              id="booking-notes"
              name="notes"
              rows={4}
              maxLength={1000}
              placeholder="Describe the issue so the technician can prepare."
              value={values.notes}
              onChange={handleChange}
            />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
