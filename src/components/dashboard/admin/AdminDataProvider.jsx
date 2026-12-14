"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const AdminDataContext = createContext(null);

const API_URL = "/api/backend/api/admin";

async function readJson(response, fallbackMessage) {
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(
      payload?.error ||
        payload?.message ||
        `${fallbackMessage} (HTTP ${response.status})`
    );
  }

  return payload ?? {};
}

export function AdminDataProvider({ user, children }) {
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestRef = useRef(null);

  const fetchAdminData = useCallback(
    () =>
      Promise.resolve().then(async () => {
        requestRef.current?.abort();

        const controller = new AbortController();
        requestRef.current = controller;

        setLoading(true);
        setError(null);

        try {
          const response = await fetch(API_URL, {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
            signal: controller.signal,
          });

          const data = await readJson(response, "Failed to load admin data.");

          if (controller.signal.aborted) return;

          setServices(data.services || []);
          setUsers(data.users || []);
          setBookings(data.bookings || []);
        } catch (requestError) {
          if (
            requestError?.name === "AbortError" ||
            controller.signal.aborted
          ) {
            return;
          }

          setError(requestError.message || "Failed to load admin data.");
        } finally {
          if (!controller.signal.aborted) setLoading(false);
        }
      }),
    []
  );

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  const updateServiceStatus = useCallback(
    async (serviceId, action, rejectionReason = "") => {
      const response = await fetch(`${API_URL}/services/${serviceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action, rejectionReason }),
      });

      const data = await readJson(response, "Failed to update the service.");

      setServices((previous) =>
        previous.map((service) =>
          service.id === serviceId ? { ...service, ...data.service } : service
        )
      );

      return data.service;
    },
    []
  );

  const updateUserRole = useCallback(async (userId, role) => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ role }),
    });

    const data = await readJson(response, "Failed to update the user role.");

    setUsers((previous) =>
      previous.map((user) =>
        user.id === userId ? { ...user, ...data.user } : user
      )
    );

    return data.user;
  }, []);

  const updateBookingStatus = useCallback(async (bookingId, status) => {
    const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ status }),
    });

    const data = await readJson(response, "Failed to update the booking.");

    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === bookingId ? { ...booking, ...data.booking } : booking
      )
    );

    return data.booking;
  }, []);

  const stats = useMemo(() => {
    const roleCounts = { customer: 0, technician: 0, admin: 0 };

    users.forEach((user) => {
      const role = String(user.role || "customer").toLowerCase();
      if (roleCounts[role] === undefined) roleCounts[role] = 0;
      roleCounts[role] += 1;
    });

    const completed = bookings.filter(
      (booking) => booking.status === "completed"
    );

    return {
      totalUsers: users.length,
      ...roleCounts,
      totalServices: services.length,
      pendingServices: services.filter(
        (service) => service.status === "pending"
      ).length,
      approvedServices: services.filter(
        (service) => service.status === "approved"
      ).length,
      rejectedServices: services.filter(
        (service) => service.status === "rejected"
      ).length,
      totalBookings: bookings.length,
      pendingBookings: bookings.filter(
        (booking) => booking.status === "pending"
      ).length,
      completedBookings: completed.length,
      totalBilled: bookings.reduce(
        (total, booking) => total + (Number(booking.amount) || 0),
        0
      ),
      completedValue: completed.reduce(
        (total, booking) => total + (Number(booking.amount) || 0),
        0
      ),
    };
  }, [bookings, services, users]);

  const payments = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.amount !== null && booking.amount !== undefined
        )
        .map((booking) => ({
          id: booking.id,
          bookingId: booking.id,
          serviceTitle: booking.serviceTitle || "Service",
          customerName: booking.customer?.name || "Customer",
          technicianName: booking.technicianName || "Unassigned technician",
          amount: Number(booking.amount) || 0,
          paymentStatus: booking.paymentStatus || "",
          bookingStatus: booking.status || "pending",
          date: booking.createdAt || booking.date,
        })),
    [bookings]
  );

  const value = useMemo(
    () => ({
      currentUser: user,
      services,
      users,
      bookings,
      payments,
      stats,
      loading,
      error,
      refresh: fetchAdminData,
      updateServiceStatus,
      updateUserRole,
      updateBookingStatus,
    }),
    [
      user,
      services,
      users,
      bookings,
      payments,
      stats,
      loading,
      error,
      fetchAdminData,
      updateServiceStatus,
      updateUserRole,
      updateBookingStatus,
    ]
  );

  return (
    <AdminDataContext.Provider value={value}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const context = useContext(AdminDataContext);

  if (!context) {
    throw new Error("useAdminData must be used inside AdminDataProvider.");
  }

  return context;
}
