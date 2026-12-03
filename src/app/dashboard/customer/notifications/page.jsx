
"use client";

import { useState } from "react";
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiTrash2,
  FiCalendar,
  FiTool,
  FiInfo,
} from "react-icons/fi";

const initialNotifications = [
  {
    id: 1,
    title: "Booking Confirmed",
    message: "Your AC Repair booking has been confirmed.",
    time: "10 minutes ago",
    type: "booking",
    read: false,
  },
  {
    id: 2,
    title: "Technician Assigned",
    message: "A technician has been assigned to your service request.",
    time: "1 hour ago",
    type: "technician",
    read: false,
  },
  {
    id: 3,
    title: "Service Update",
    message: "Your previous service request has been completed.",
    time: "Yesterday",
    type: "service",
    read: true,
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(
    initialNotifications
  );

  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.read;
    return true;
  });

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const getIcon = (type) => {
    switch (type) {
      case "booking":
        return <FiCalendar />;
      case "technician":
        return <FiTool />;
      case "service":
        return <FiCheckCircle />;
      default:
        return <FiInfo />;
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Stay updated with your bookings and services.
          </p>
        </div>

        <button
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className="flex items-center gap-2 self-start rounded-lg border border-indigo-100 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FiCheck />
          Mark all as read
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Notifications</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-800">
            {notifications.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Unread Notifications</p>
          <h2 className="mt-2 text-2xl font-bold text-indigo-600">
            {unreadCount}
          </h2>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 border-b border-gray-200">
        <button
          onClick={() => setFilter("all")}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            filter === "all"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("unread")}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            filter === "unread"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500"
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notification List */}
      <div className="space-y-3">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((item) => (
            <div
              key={item.id}
              className={`flex items-start gap-4 rounded-xl border p-4 transition ${
                item.read
                  ? "border-gray-100 bg-white"
                  : "border-indigo-100 bg-indigo-50/40"
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-lg text-indigo-600">
                {getIcon(item.type)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-gray-800">
                    {item.title}
                  </h3>

                  {!item.read && (
                    <span className="h-2 w-2 rounded-full bg-indigo-600" />
                  )}
                </div>

                <p className="mt-1 text-sm text-gray-600">
                  {item.message}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  {item.time}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!item.read && (
                  <button
                    onClick={() => markAsRead(item.id)}
                    title="Mark as read"
                    className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-100"
                  >
                    <FiCheck size={18} />
                  </button>
                )}

                <button
                  onClick={() => deleteNotification(item.id)}
                  title="Delete notification"
                  className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 bg-white py-16 text-center">
            <FiBell className="mx-auto text-4xl text-gray-300" />
            <h3 className="mt-4 font-semibold text-gray-700">
              No notifications found
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              You are all caught up!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
