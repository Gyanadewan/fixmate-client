
"use client";

import { useState } from "react";
import { FiCalendar, FiMapPin } from "react-icons/fi";

const bookings = [
  {
    id: "FM-1024",
    service: "AC Repair",
    technician: "Rahim Ahmed",
    date: "Dec 03, 2026",
    price: "৳1200",
    status: "Pending",
  },
  {
    id: "FM-1025",
    service: "Plumbing Service",
    technician: "Karim Hasan",
    date: "Dec 04, 2026",
    price: "৳800",
    status: "Confirmed",
  },
  {
    id: "FM-1026",
    service: "Home Cleaning",
    technician: "Sakib Islam",
    date: "Dec 05, 2026",
    price: "৳1500",
    status: "In Progress",
  },
];

const styles = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  "In Progress": "bg-purple-100 text-purple-700",
};

export default function MyBookingsPage() {
  const [filter, setFilter] = useState("All");

  const filteredBookings =
    filter === "All"
      ? bookings
      : bookings.filter((booking) => booking.status === filter);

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

      <div className="flex flex-wrap gap-2">
        {["All", "Pending", "Confirmed", "In Progress"].map((item) => (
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

      <div className="space-y-4">
        {filteredBookings.map((booking) => (
          <div
            key={booking.id}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-400">
                  Booking #{booking.id}
                </p>
                <h2 className="mt-2 text-lg font-bold text-gray-800">
                  {booking.service}
                </h2>
              </div>

              <span className={`rounded-full px-3 py-2 text-xs font-semibold ${styles[booking.status]}`}>
                {booking.status}
              </span>
            </div>

            <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <FiCalendar className="text-indigo-500" />
                {booking.date}
              </p>

              <p className="flex items-center gap-2 text-sm text-gray-500">
                <FiMapPin className="text-indigo-500" />
                {booking.technician}
              </p>

              <p className="text-sm font-bold text-indigo-600">
                {booking.price}
              </p>
            </div>
          </div>
        ))}

        {filteredBookings.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
            No bookings found.
          </div>
        )}
      </div>
    </div>
  );
}
