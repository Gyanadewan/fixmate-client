
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api-client";

import {
  FiCalendar,
  FiMapPin,
  FiAlertCircle,
  FiRefreshCw,
  FiCheckCircle,
  FiArrowRight,
} from "react-icons/fi";
import StripeCheckoutButton from "@/components/payments/StripeCheckoutButton";

const filters = [
  "All",
  "Pending",
  "Accepted",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
];

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  accepted: "bg-blue-100 text-blue-700",
  in_progress: "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

// Mirrors BOOKING_TRANSITIONS on the Express server.
const cancellableStatuses = ["pending", "accepted", "in_progress"];

function formatStatus(status) {
  return String(status || "pending")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

// Get customer bookings (same-origin; cookie session is verified by Express)
async function getCustomerBookings() {
  const data = await apiRequest("/api/bookings/me");

  return data.bookings || [];
}

export default function MyBookingsPage() {
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancelTarget, setCancelTarget] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Load bookings
  const loadBookings = useCallback(
    () =>
      Promise.resolve().then(async () => {
        try {
          setLoading(true);
          setError("");

          const data = await getCustomerBookings();

          setBookings(data);
        } catch (err) {
          setError(err.message || "Something went wrong");
        } finally {
          setLoading(false);
        }
      }),
    []
  );

  // Cancel a booking through the existing Express endpoint.
  const cancelBooking = async (bookingId) => {
    if (!bookingId) return;

    try {
      setCancelling(true);
      setActionError("");

      await apiRequest(
        `/api/bookings/${bookingId}/cancel`,
        { method: "PATCH" }
      );

      setBookings((previous) =>
        previous.map((booking) =>
          (booking._id || booking.id) === bookingId
            ? {
                ...booking,
                status: "cancelled",
                cancelledAt: new Date().toISOString(),
              }
            : booking
        )
      );

      setCancelTarget("");
    } catch (err) {
      setActionError(
        err.message || "Could not cancel this booking."
      );
    } finally {
      setCancelling(false);
    }
  };

  // Authentication check
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    loadBookings();
  }, [isPending, user, router, loadBookings]);

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    if (filter === "All") return true;

    return (
      String(booking.status || "").toLowerCase() ===
      filter.toLowerCase().replaceAll(" ", "_")
    );
  });

  // Authentication loading
  if (isPending || !user) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Checking your account...
        </p>
      </div>
    );
  }

  // Bookings loading
  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">
          My Bookings
        </h1>

        <div className="rounded-2xl bg-white p-10 text-center">
          <FiRefreshCw
            className="mx-auto mb-3 animate-spin text-indigo-600"
            size={24}
          />

          <p className="text-sm text-gray-500">
            Loading your bookings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Bookings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Track and manage your service bookings.
        </p>
      </div>

      {/* Booking Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              filter === item
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 hover:bg-indigo-50"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <FiAlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <p className="text-sm font-medium text-red-700">
                {error}
              </p>

              <button
                onClick={loadBookings}
                className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700"
              >
                <FiRefreshCw size={14} />
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Error Message */}
      {actionError && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <FiAlertCircle size={20} className="mt-0.5 shrink-0" />
          <p>{actionError}</p>
        </div>
      )}

      {/* Booking List */}
      {!error && (
        <div className="space-y-4">

          {filteredBookings.map((booking) => {
            const id = booking._id || booking.id;

            const status = String(
              booking.status || "pending"
            ).toLowerCase();

            const service =
              booking.serviceTitle || "Unknown Service";

            const technician =
              booking.technicianName || "Not assigned";

            const price =
              booking.finalAmount ?? booking.amount ?? 0;

            const paymentStatus = String(
              booking.paymentStatus ??
              booking.payment?.status ??
              "unpaid"
            ).toLowerCase();

            const isPaid = [
              "paid",
              "succeeded",
              "success",
            ].includes(paymentStatus);

            const canPay =
              status === "completed" &&
              !isPaid &&
              Number(price) > 0;

            const canCancel = cancellableStatuses.includes(status);

            return (
              <div
                key={id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
              >

                {/* Booking Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-400">
                      Booking #{String(id).slice(-8)}
                    </p>

                    <h2 className="mt-2 text-lg font-bold text-gray-800">
                      {service}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-2 text-xs font-semibold ${
                      statusStyles[status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {formatStatus(status)}
                  </span>
                </div>

                {/* Booking Information */}
                <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">

                  <p className="flex items-center gap-2 text-sm text-gray-500">
                    <FiCalendar className="shrink-0 text-indigo-500" />
                    {formatDate(booking.date || booking.createdAt)}
                  </p>

                  <p className="flex items-center gap-2 text-sm text-gray-500">
                    <FiMapPin className="shrink-0 text-indigo-500" />
                    {technician}
                  </p>

                  <p className="text-sm font-bold text-indigo-600">
                    ৳{Number(price).toLocaleString("en-BD")}
                  </p>

                </div>

                {/* Address */}
                {booking.address && (
                  <p className="mt-3 text-xs text-gray-400">
                    Address: {booking.address}
                  </p>
                )}

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/dashboard/customer/my-bookings/${id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
                  >
                    View Details
                    <FiArrowRight size={14} />
                  </Link>

                  {status === "completed" && (
                    <Link
                      href={`/dashboard/customer/my-bookings/${id}#review`}
                      className="rounded-xl border border-amber-200 px-4 py-2 text-sm font-semibold text-amber-600 transition hover:bg-amber-50"
                    >
                      Review Service
                    </Link>
                  )}

                  {canCancel && cancelTarget !== id && (
                    <button
                      type="button"
                      onClick={() => {
                        setActionError("");
                        setCancelTarget(id);
                      }}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Cancel Booking
                    </button>
                  )}

                  {canCancel && cancelTarget === id && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 px-3 py-2">
                      <span className="text-sm font-medium text-red-700">
                        Cancel this booking?
                      </span>

                      <button
                        type="button"
                        onClick={() => cancelBooking(id)}
                        disabled={cancelling}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                      >
                        {cancelling ? "Cancelling..." : "Yes, cancel"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setCancelTarget("")}
                        disabled={cancelling}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                      >
                        Keep
                      </button>
                    </div>
                  )}
                </div>

                {/* Paid Status */}
                {isPaid && (
                  <div className="mt-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-700">
                    <FiCheckCircle size={18} />
                    Payment Completed
                  </div>
                )}

                {/* Payment Due */}
                {canPay && (
                  <div className="mt-5 space-y-3">

                    <div className="flex items-center gap-2 text-sm font-medium text-amber-600">
                      <FiAlertCircle size={17} />
                      Payment Due
                    </div>

                    <StripeCheckoutButton booking={booking} />

                  </div>
                )}

                {/* Invalid Amount */}
                {status === "completed" &&
                  !isPaid &&
                  Number(price) <= 0 && (
                    <p className="mt-3 text-xs text-red-500">
                      A valid final amount must be set before payment.
                    </p>
                  )}

              </div>
            );
          })}

          {/* Empty State */}
          {filteredBookings.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
              <FiAlertCircle
                size={30}
                className="mx-auto mb-3 text-gray-400"
              />

              <h3 className="font-semibold text-gray-700">
                No bookings found
              </h3>

              <p className="mt-2 text-sm">
                There are no bookings in this category.
              </p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
