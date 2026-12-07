
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

import {
  FiCalendar,
  FiMapPin,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

function formatStatus(status) {
  return String(status || "pending")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

async function getCustomerBookings() {
  // Get JWT from Better Auth session
  const tokenResponse = await fetch(
    `${API_URL}/api/auth/token`,
    {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    }
  );

  const tokenData = await tokenResponse.json();

  if (!tokenResponse.ok) {
    throw new Error(
      tokenData.message || "Authentication failed"
    );
  }

  // Fetch bookings using JWT
  const response = await fetch(
    `${API_URL}/api/bookings/me`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch bookings"
    );
  }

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

  async function loadBookings() {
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
  }

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    loadBookings();
  }, [isPending, user, router]);

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "All") return true;

    return (
      String(booking.status || "").toLowerCase() ===
      filter.toLowerCase().replaceAll(" ", "_")
    );
  });

  if (isPending || !user) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Checking your account...
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">
          My Bookings
        </h1>

        <div className="rounded-2xl bg-white p-10 text-center">
          <p className="text-sm text-gray-500">
            Loading your bookings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Bookings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Track and manage your service bookings.
        </p>
      </div>

      {/* Filters */}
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

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={loadBookings}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700"
          >
            <FiRefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* Booking List */}
      {!error && (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const id = booking._id;

            const status = String(
              booking.status || "pending"
            ).toLowerCase();

            const service =
              booking.serviceTitle || "Unknown Service";

            const technician =
              booking.technicianName || "Not assigned";

            const price =
              booking.finalAmount ??
              booking.amount ??
              0;

            return (
              <div
                key={id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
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

                {booking.address && (
                  <p className="mt-3 text-xs text-gray-400">
                    Address: {booking.address}
                  </p>
                )}
              </div>
            );
          })}

          {filteredBookings.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
              <FiAlertCircle
                size={30}
                className="mx-auto mb-3 text-gray-400"
              />

              No bookings found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
