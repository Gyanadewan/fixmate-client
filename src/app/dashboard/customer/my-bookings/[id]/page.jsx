
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api-client";

import {
  FiArrowLeft,
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiFileText,
  FiMapPin,
  FiRefreshCw,
  FiStar,
  FiUser,
  FiXCircle,
} from "react-icons/fi";

import StripeCheckoutButton from "@/components/payments/StripeCheckoutButton";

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
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-1 text-amber-500">
      {Array.from({ length: 5 }).map((_, index) => (
        <FiStar
          key={index}
          size={15}
          fill={index < rating ? "currentColor" : "none"}
        />
      ))}
    </div>
  );
}

export default function BookingDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const bookingId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [booking, setBooking] = useState(null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [cancelling, setCancelling] = useState(false);

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBooking = useCallback(
    () =>
      Promise.resolve().then(async () => {
        if (!bookingId) {
          setError("Invalid booking reference.");
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          setError("");

          const data = await apiRequest(
            `/api/bookings/me/${encodeURIComponent(bookingId)}`
          );

          setBooking(data.booking || null);

          if (
            String(data.booking?.status || "").toLowerCase() ===
            "completed"
          ) {
            try {
              const reviewsData = await apiRequest(
                "/api/reviews/my-reviews"
              );

              const existing = (reviewsData.reviews || []).find(
                (item) => String(item.bookingId) === String(bookingId)
              );

              setReview(existing || null);
            } catch {
              // A review lookup failure must not hide the booking itself.
              setReview(null);
            }
          }
        } catch (err) {
          setError(err.message || "Could not load this booking.");
        } finally {
          setLoading(false);
        }
      }),
    [bookingId]
  );

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    loadBooking();
  }, [isPending, user, router, loadBooking]);

  const cancelBooking = async () => {
    if (!booking) return;

    try {
      setCancelling(true);
      setActionError("");

      await apiRequest(
        `/api/bookings/${booking._id || booking.id}/cancel`,
        { method: "PATCH" }
      );

      setBooking((previous) => ({
        ...previous,
        status: "cancelled",
        cancelledAt: new Date().toISOString(),
      }));
    } catch (err) {
      setActionError(
        err.message || "Could not cancel this booking."
      );
    } finally {
      setCancelling(false);
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();

    if (rating < 1 || rating > 5) {
      setActionError("Please choose a rating between 1 and 5 stars.");
      return;
    }

    try {
      setSubmittingReview(true);
      setActionError("");

      const data = await apiRequest("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: booking._id || booking.id,
          rating,
          comment: comment.trim(),
        }),
      });

      setReview(data.review || null);
      setComment("");
      setRating(0);
    } catch (err) {
      setActionError(err.message || "Could not submit your review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <FiRefreshCw
          className="mx-auto mb-3 animate-spin text-indigo-600"
          size={24}
        />
        <p className="text-sm text-gray-500">Loading booking details...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/customer/my-bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <FiArrowLeft size={15} />
          Back to My Bookings
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <FiAlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />
            <div>
              <p className="text-sm font-medium text-red-700">
                {error || "Booking not found."}
              </p>

              <button
                type="button"
                onClick={loadBooking}
                className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700"
              >
                <FiRefreshCw size={14} />
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const id = booking._id || booking.id;

  const status = String(booking.status || "pending").toLowerCase();

  const paymentStatus = String(
    booking.paymentStatus ?? booking.payment?.status ?? "unpaid"
  ).toLowerCase();

  const isPaid = ["paid", "succeeded", "success"].includes(paymentStatus);

  const price = Number(booking.finalAmount ?? booking.amount ?? 0);

  const canPay = status === "completed" && !isPaid && price > 0;

  const canCancel = cancellableStatuses.includes(status);

  const timeline = [
    { label: "Requested", value: booking.createdAt },
    { label: "Accepted", value: booking.acceptedAt },
    { label: "Started", value: booking.startedAt },
    { label: "Completed", value: booking.completedAt },
    { label: "Rejected", value: booking.rejectedAt },
    { label: "Cancelled", value: booking.cancelledAt },
  ].filter((item) => item.value);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/customer/my-bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <FiArrowLeft size={15} />
          Back to My Bookings
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-400">
              Booking #{String(id).slice(-8)}
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-800">
              {booking.serviceTitle || "Service booking"}
            </h1>
          </div>

          <span
            className={`rounded-full px-3 py-2 text-xs font-semibold ${
              statusStyles[status] || "bg-gray-100 text-gray-600"
            }`}
          >
            {formatStatus(status)}
          </span>
        </div>
      </div>

      {actionError && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
          <FiAlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
          <p className="text-sm font-medium text-red-700">{actionError}</p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Details */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-800">
            Appointment details
          </h2>

          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <FiUser className="mt-0.5 shrink-0 text-indigo-500" size={18} />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Technician
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-700">
                  {booking.technicianName || "Not assigned"}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FiCalendar className="mt-0.5 shrink-0 text-indigo-500" size={18} />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Date
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-700">
                  {formatDate(booking.date || booking.createdAt)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FiClock className="mt-0.5 shrink-0 text-indigo-500" size={18} />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Time
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-700">
                  {booking.time || "Not specified"}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FiMapPin className="mt-0.5 shrink-0 text-indigo-500" size={18} />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Service address
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-700">
                  {booking.address || "Not provided"}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-6 flex items-start gap-3 border-t border-gray-100 pt-5">
            <FiFileText className="mt-0.5 shrink-0 text-indigo-500" size={18} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Problem details
              </p>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                {booking.notes || "No additional notes were provided."}
              </p>
            </div>
          </div>

          {timeline.length > 0 && (
            <div className="mt-6 border-t border-gray-100 pt-5">
              <h3 className="text-sm font-bold text-gray-800">
                Booking timeline
              </h3>

              <ul className="mt-3 space-y-2">
                {timeline.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-gray-500">{item.label}</span>
                    <span className="font-medium text-gray-700">
                      {formatDateTime(item.value)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Payment & actions */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800">Payment</h2>

            <p className="mt-3 text-3xl font-bold text-indigo-600">
              ৳{price.toLocaleString("en-BD")}
            </p>

            <span
              className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                isPaid
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {isPaid ? <FiCheckCircle size={14} /> : <FiCreditCard size={14} />}
              {isPaid ? "Paid" : "Unpaid"}
            </span>

            {canPay && (
              <div className="mt-5 space-y-3">
                <p className="flex items-center gap-2 text-sm font-medium text-amber-600">
                  <FiAlertCircle size={16} />
                  Payment is due for this completed booking.
                </p>

                <StripeCheckoutButton booking={booking} />
              </div>
            )}

            {status === "completed" && !isPaid && price <= 0 && (
              <p className="mt-4 text-xs text-red-500">
                A valid final amount must be set before payment.
              </p>
            )}
          </div>

          {canCancel && (
            <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-800">
                Cancel booking
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                You can cancel while the booking is pending, accepted or in
                progress. This cannot be undone.
              </p>

              <button
                type="button"
                onClick={cancelBooking}
                disabled={cancelling}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? (
                  <FiRefreshCw className="animate-spin" size={15} />
                ) : (
                  <FiXCircle size={15} />
                )}
                {cancelling ? "Cancelling..." : "Cancel this booking"}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Review */}
      {status === "completed" && (
        <section
          id="review"
          className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-gray-800">
            Your review
          </h2>

          {review ? (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FiCheckCircle className="text-green-600" size={18} />
                  <span className="text-sm font-semibold text-green-700">
                    Review submitted
                  </span>
                </div>

                <Stars rating={Number(review.rating) || 0} />
              </div>

              <p className="mt-3 text-sm leading-6 text-green-800">
                {review.comment || "No comment provided."}
              </p>

              <p className="mt-3 text-xs text-green-700">
                Reviewed on {formatDate(review.createdAt)}
              </p>
            </div>
          ) : (
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  How was the service?
                </p>

                <div className="mt-2 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const value = index + 1;
                    const filled = value <= (hoveredRating || rating);

                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        onMouseEnter={() => setHoveredRating(value)}
                        onMouseLeave={() => setHoveredRating(0)}
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        className="rounded p-1 text-amber-500 transition hover:scale-110"
                      >
                        <FiStar
                          size={26}
                          fill={filled ? "currentColor" : "none"}
                        />
                      </button>
                    );
                  })}

                  {rating > 0 && (
                    <span className="ml-2 text-sm font-medium text-gray-600">
                      {rating}/5
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="text-sm font-semibold text-gray-700"
                >
                  Comment (optional)
                </label>

                <textarea
                  id="review-comment"
                  rows={4}
                  maxLength={1000}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Tell other customers about your experience."
                  className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview || rating < 1}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submittingReview && (
                  <FiRefreshCw className="animate-spin" size={15} />
                )}
                {submittingReview ? "Submitting..." : "Submit review"}
              </button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
