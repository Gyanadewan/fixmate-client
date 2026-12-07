
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import DashboardCard from "@/components/dashboard/customar/CustomerDashboardCard";
import { authClient } from "@/lib/auth-client";

import {
  FiArrowRight,
  FiSearch,
  FiCalendar,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  accepted: "bg-blue-100 text-blue-700",
  in_progress: "bg-indigo-100 text-indigo-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  rejected: "bg-red-100 text-red-700",
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const formatStatus = (status) => {
  return status
    ?.replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase()) || "Unknown";
};

export default function CustomerDashboard() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");

        // Step 1: Get JWT token
        const tokenResponse = await fetch(
          `${API_URL}/api/auth/token`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error(
            tokenData.message || "Unable to get authentication token"
          );
        }

        // Step 2: Get customer bookings
        const response = await fetch(
          `${API_URL}/api/bookings/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${tokenData.token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load bookings"
          );
        }

        setBookings(data.bookings || []);
      } catch (err) {
        console.error("Dashboard booking error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [isPending, user, router]);

  // Calculate statistics from real bookings
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled"
  ).length;

  // Show latest 3 bookings
  const recentBookings = bookings.slice(0, 3);

  if (isPending || loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white sm:p-8">
        <div className="relative z-10 max-w-xl">
          <p className="text-sm text-indigo-100">
            Welcome to FixMate
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Hello, {user?.name || "Customer"}! 👋
          </h1>

          <p className="mt-3 text-sm leading-6 text-indigo-100">
            Find trusted technicians and manage all your
            home service bookings from one place.
          </p>

          <Link
            href="/dashboard/customer/browse-services"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            Browse Services
            <FiArrowRight />
          </Link>
        </div>

        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-white/10" />
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-800">
            Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your booking activities at a glance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardCard
            title="Total Bookings"
            value={totalBookings}
            icon="calendar"
            color="indigo"
          />

          <DashboardCard
            title="Pending Bookings"
            value={pendingBookings}
            icon="clock"
            color="amber"
          />

          <DashboardCard
            title="Completed"
            value={completedBookings}
            icon="check"
            color="green"
          />

          <DashboardCard
            title="Cancelled"
            value={cancelledBookings}
            icon="cancel"
            color="red"
          />
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/customer/browse-services"
            className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <FiSearch size={23} />
              </div>

              <div>
                <h3 className="font-semibold text-gray-800">
                  Find a Service
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Explore available technicians
                </p>
              </div>
            </div>

            <FiArrowRight className="text-gray-400" />
          </Link>

          <Link
            href="/dashboard/customer/my-bookings"
            className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                <FiCalendar size={23} />
              </div>

              <div>
                <h3 className="font-semibold text-gray-800">
                  My Bookings
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Track your service bookings
                </p>
              </div>
            </div>

            <FiArrowRight className="text-gray-400" />
          </Link>
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Recent Bookings
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Your latest service activities
            </p>
          </div>

          <Link
            href="/dashboard/customer/my-bookings"
            className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View All <FiArrowRight />
          </Link>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-500">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="p-10 text-center">
            <FiCalendar className="mx-auto text-4xl text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-700">
              No Bookings Yet
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              You haven't booked any services yet.
            </p>

            <Link
              href="/dashboard/customer/browse-services"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Services
              <FiArrowRight />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Technician</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentBookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {booking.serviceTitle || "Service"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        #{booking._id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {booking.technicianName || "Not assigned"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(booking.date)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-800">
                      ৳{booking.finalAmount ?? booking.amount ?? 0}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[booking.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatStatus(booking.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}
