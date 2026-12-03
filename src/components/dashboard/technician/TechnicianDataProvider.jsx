"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  INITIAL_ACTIVITIES,
  INITIAL_BOOKINGS,
  INITIAL_SERVICES,
} from "@/lib/mock/technicianData";
import { monthKey } from "@/lib/technician/utils";

const STORAGE_KEY = "fixmate:technician-dashboard:v1";

const TechnicianDataContext = createContext(null);

function createDefaultProfile(user) {
  return {
    name: user?.name || "",
    email: user?.email || "",
    image: user?.image || "",
    phone: "",
    location: "",
    bio: "",
    specialties: "",
    experience: "",
    availability: "",
    website: "",
    createdAt: user?.createdAt || "",
  };
}

function makeId(prefix) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }

  return `${prefix}-${Date.now()}`;
}

function sortByDateDescending(items, field) {
  return [...items].sort((a, b) => {
    const first = new Date(a[field] || 0).getTime();
    const second = new Date(b[field] || 0).getTime();
    return second - first;
  });
}

function createInitialState(user) {
  return {
    services: INITIAL_SERVICES,
    bookings: INITIAL_BOOKINGS,
    activities: INITIAL_ACTIVITIES,
    profile: createDefaultProfile(user),
  };
}

/**
 * Dashboard-only state layer.
 *
 * It intentionally uses temporary seed data and localStorage because the
 * client does not expose service/booking APIs yet. Every action is isolated
 * here so it can later be swapped for real requests without touching the UI.
 */
export function TechnicianDataProvider({ user, children }) {
  const [state, setState] = useState(() => createInitialState(user));
  const [hydrated, setHydrated] = useState(false);

  // Load browser-persisted preview data after mount to avoid SSR mismatches.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const stored = JSON.parse(raw);

        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from browser storage after mount
        setState((previous) => ({
          services: Array.isArray(stored.services)
            ? stored.services
            : previous.services,
          bookings: Array.isArray(stored.bookings)
            ? stored.bookings
            : previous.bookings,
          activities: Array.isArray(stored.activities)
            ? stored.activities
            : previous.activities,
          profile: {
            ...previous.profile,
            ...(stored.profile && typeof stored.profile === "object"
              ? stored.profile
              : {}),
            name: stored.profile?.name || previous.profile.name,
            email: previous.profile.email,
            image: stored.profile?.image ?? previous.profile.image,
            createdAt: previous.profile.createdAt,
          },
        }));
      }
    } catch {
      // Local storage may be unavailable (private mode, quota). The dashboard
      // still works with the in-memory mock data.
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist only after the initial read completes.
  useEffect(() => {
    if (!hydrated) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / disabled-storage errors.
    }
  }, [hydrated, state]);

  const addActivity = useCallback((kind, title, description, at) => {
    return {
      id: makeId("act"),
      kind,
      title,
      description,
      at: at || new Date().toISOString(),
    };
  }, []);

  const addService = useCallback(
    (values) => {
      const now = new Date().toISOString();
      const service = {
        ...values,
        id: makeId("svc"),
        status: "pending",
        submittedAt: now,
        reviewedAt: "",
        rejectionReason: "",
        views: 0,
        bookingCount: 0,
      };

      setState((previous) => ({
        ...previous,
        services: [service, ...previous.services],
        activities: [
          addActivity(
            "service_submitted",
            `${service.title} submitted for review`,
            "Admin approval usually takes 1–2 business days.",
            now
          ),
          ...previous.activities,
        ].slice(0, 20),
      }));

      return service;
    },
    [addActivity]
  );

  const updateService = useCallback(
    (serviceId, values) => {
      let updatedService = null;

      setState((previous) => {
        const services = previous.services.map((service) => {
          if (service.id !== serviceId) return service;

          updatedService = {
            ...service,
            ...values,
            status: "pending",
            reviewedAt: "",
            rejectionReason: "",
            resubmittedAt: new Date().toISOString(),
          };

          return updatedService;
        });

        if (!updatedService) return previous;

        return {
          ...previous,
          services,
          activities: [
            addActivity(
              "service_submitted",
              `${updatedService.title} resubmitted for review`,
              "Changes to a service require admin approval again.",
              updatedService.resubmittedAt
            ),
            ...previous.activities,
          ].slice(0, 20),
        };
      });

      return updatedService;
    },
    [addActivity]
  );

  const deleteService = useCallback((serviceId) => {
    setState((previous) => {
      const service = previous.services.find((item) => item.id === serviceId);
      if (!service) return previous;

      return {
        ...previous,
        services: previous.services.filter((item) => item.id !== serviceId),
        activities: [
          {
            id: makeId("act"),
            kind: "service_deleted",
            title: `${service.title} was removed`,
            description: "The service is no longer listed in your profile.",
            at: new Date().toISOString(),
          },
          ...previous.activities,
        ].slice(0, 20),
      };
    });
  }, []);

  const acceptBooking = useCallback(
    (bookingId) => {
      setState((previous) => {
        const booking = previous.bookings.find((item) => item.id === bookingId);
        if (!booking) return previous;

        const acceptedAt = new Date().toISOString();

        return {
          ...previous,
          bookings: previous.bookings.map((item) =>
            item.id === bookingId
              ? { ...item, status: "accepted", acceptedAt }
              : item
          ),
          activities: [
            addActivity(
              "booking_accepted",
              `Booking accepted for ${booking.customer.name}`,
              `${booking.serviceTitle} · ${booking.date}`,
              acceptedAt
            ),
            ...previous.activities,
          ].slice(0, 20),
        };
      });
    },
    [addActivity]
  );

  const rejectBooking = useCallback(
    (bookingId) => {
      setState((previous) => {
        const booking = previous.bookings.find((item) => item.id === bookingId);
        if (!booking) return previous;

        const rejectedAt = new Date().toISOString();

        return {
          ...previous,
          bookings: previous.bookings.map((item) =>
            item.id === bookingId
              ? { ...item, status: "rejected", rejectedAt }
              : item
          ),
          activities: [
            addActivity(
              "booking_rejected",
              `Booking request declined for ${booking.customer.name}`,
              `${booking.serviceTitle} · ${booking.date}`,
              rejectedAt
            ),
            ...previous.activities,
          ].slice(0, 20),
        };
      });
    },
    [addActivity]
  );

  const startBooking = useCallback(
    (bookingId) => {
      setState((previous) => {
        const booking = previous.bookings.find((item) => item.id === bookingId);
        if (!booking) return previous;

        const startedAt = new Date().toISOString();

        return {
          ...previous,
          bookings: previous.bookings.map((item) =>
            item.id === bookingId
              ? { ...item, status: "in_progress", startedAt }
              : item
          ),
          activities: [
            addActivity(
              "booking_started",
              `Job started for ${booking.customer.name}`,
              `${booking.serviceTitle} · ${booking.date}`,
              startedAt
            ),
            ...previous.activities,
          ].slice(0, 20),
        };
      });
    },
    [addActivity]
  );

  const completeBooking = useCallback(
    (bookingId) => {
      setState((previous) => {
        const booking = previous.bookings.find((item) => item.id === bookingId);
        if (!booking) return previous;

        const completedAt = new Date().toISOString();

        return {
          ...previous,
          bookings: previous.bookings.map((item) =>
            item.id === bookingId
              ? { ...item, status: "completed", completedAt }
              : item
          ),
          activities: [
            addActivity(
              "booking_completed",
              `Booking completed for ${booking.customer.name}`,
              `${booking.serviceTitle} · $${booking.amount} earned`,
              completedAt
            ),
            ...previous.activities,
          ].slice(0, 20),
        };
      });
    },
    [addActivity]
  );

  const updateProfile = useCallback((values) => {
    setState((previous) => ({
      ...previous,
      profile: {
        ...previous.profile,
        ...values,
        email: previous.profile.email,
      },
      activities: [
        {
          id: makeId("act"),
          kind: "profile_updated",
          title: "Profile details updated",
          description: "Your technician profile was saved.",
          at: new Date().toISOString(),
        },
        ...previous.activities,
      ].slice(0, 20),
    }));
  }, []);

  const resetMockData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors — resetting the in-memory state still works.
    }

    setState(createInitialState(user));
  }, [user]);

  const derived = useMemo(() => {
    const { services, bookings, activities, profile } = state;

    const totalServices = services.length;
    const approvedServices = services.filter(
      (service) => service.status === "approved"
    ).length;
    const pendingServices = services.filter(
      (service) => service.status === "pending"
    ).length;
    const rejectedServices = services.filter(
      (service) => service.status === "rejected"
    ).length;

    const pendingBookings = sortByDateDescending(
      bookings.filter((booking) => booking.status === "pending"),
      "createdAt"
    );
    const activeBookings = sortByDateDescending(
      bookings.filter(
        (booking) =>
          booking.status === "accepted" || booking.status === "in_progress"
      ),
      "date"
    );
    const completedBookings = sortByDateDescending(
      bookings.filter((booking) => booking.status === "completed"),
      "completedAt"
    );

    const completedRevenue = completedBookings.reduce(
      (total, booking) => total + (Number(booking.amount) || 0),
      0
    );
    const activeRevenue = activeBookings.reduce(
      (total, booking) => total + (Number(booking.amount) || 0),
      0
    );
    const pendingRevenue = pendingBookings.reduce(
      (total, booking) => total + (Number(booking.amount) || 0),
      0
    );

    const now = new Date();
    const currentMonth = `${now.getUTCFullYear()}-${String(
      now.getUTCMonth() + 1
    ).padStart(2, "0")}`;
    const monthlyEarnings = completedBookings
      .filter(
        (booking) =>
          monthKey(booking.completedAt || booking.date) === currentMonth
      )
      .reduce((total, booking) => total + (Number(booking.amount) || 0), 0);

    return {
      profile,
      services,
      bookings,
      activities: sortByDateDescending(activities, "at"),
      pendingBookings,
      activeBookings,
      completedBookings,
      pendingServicesList: services.filter(
        (service) => service.status === "pending"
      ),
      stats: {
        totalServices,
        approvedServices,
        pendingServices,
        rejectedServices,
        totalBookings: bookings.length,
        pendingRequests: pendingBookings.length,
        activeBookingCount: activeBookings.length,
        completedBookings: completedBookings.length,
        completedRevenue,
        activeRevenue,
        pendingRevenue,
        monthlyEarnings,
        averageBooking: completedBookings.length
          ? Math.round(completedRevenue / completedBookings.length)
          : 0,
      },
    };
  }, [state]);

  const value = useMemo(
    () => ({
      ...derived,
      sessionUser: user,
      hydrated,
      addService,
      updateService,
      deleteService,
      acceptBooking,
      rejectBooking,
      startBooking,
      completeBooking,
      updateProfile,
      resetMockData,
    }),
    [
      derived,
      user,
      hydrated,
      addService,
      updateService,
      deleteService,
      acceptBooking,
      rejectBooking,
      startBooking,
      completeBooking,
      updateProfile,
      resetMockData,
    ]
  );

  return (
    <TechnicianDataContext.Provider value={value}>
      {children}
    </TechnicianDataContext.Provider>
  );
}

export function useTechnicianData() {
  const context = useContext(TechnicianDataContext);

  if (!context) {
    throw new Error(
      "useTechnicianData must be used inside a TechnicianDataProvider."
    );
  }

  return context;
}
