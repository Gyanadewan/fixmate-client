
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

import {
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";

const API_URL =
  process.env.EXPRESS_API_URL || "http://localhost:5000";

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
      data.message || "Failed to fetch booking history"
    );
  }

  return data.bookings || [];
}

export default function BookingHistoryPage() {
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");

      const data = await getCustomerBookings();

      const history = data.filter((booking) =>
        ["completed", "cancelled"].includes(
          String(booking.status || "").toLowerCase()
        )
      );

      setBookings(history);
    } catch (err) {
      setError(
        err.message || "Something went wrong"
      );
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

    loadHistory();
  }, [isPending, user, router]);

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
          Booking History
        </h1>

        <div className="rounded-2xl bg-white p-10 text-center">
          <p className="text-sm text-gray-500">
            Loading booking history...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Booking History
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View your completed and cancelled bookings.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={loadHistory}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700"
          >
            <FiRefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!error && bookings.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
          <FiAlertCircle
            size={35}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-4 font-bold text-gray-800">
            No booking history found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Your completed and cancelled bookings will appear here.
          </p>
        </div>
      )}

      {/* Booking History */}
      {!error && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((item) => {
            const isCompleted =
              item.status === "completed";

            const id = item._id;

            const service =
              item.serviceTitle || "Unknown Service";

            const technician =
              item.technicianName || "Not assigned";

            const price =
              item.finalAmount ??
              item.amount ??
              0;

            return (
              <div
                key={id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`rounded-xl p-3 ${
                      isCompleted
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {isCompleted ? (
                      <FiCheckCircle size={23} />
                    ) : (
                      <FiXCircle size={23} />
                    )}
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-800">
                      {service}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Technician: {technician}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      #{String(id).slice(-8)} ·{" "}
                      {formatDate(item.completedAt || item.cancelledAt || item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="sm:text-right">
                  <p className="font-bold text-gray-800">
                    ৳{Number(price).toLocaleString("en-BD")}
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      isCompleted
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {isCompleted ? "Completed" : "Cancelled"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
