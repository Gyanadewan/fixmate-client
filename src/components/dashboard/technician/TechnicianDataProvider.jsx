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
import { useSession } from "@/lib/auth-client";

const TechnicianDataContext = createContext(null);

const API_URL = "/api/backend/api/technician";

const DEFAULT_PROFILE = {
  name: "",
  email: "",
  image: "",
  phone: "",
  location: "",
  bio: "",
  specialties: "",
  experience: "",
  availability: "Available",
  website: "",
};

function toText(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  return String(value);
}

function mergeProfile(profileDoc, user) {
  const source = profileDoc || {};

  return {
    ...DEFAULT_PROFILE,
    ...source,
    name: toText(source.name) || toText(user?.name),
    email: toText(user?.email) || toText(source.email),
    image: toText(source.image) || toText(user?.image),
    phone: toText(source.phone),
    location: toText(source.location),
    bio: toText(source.bio),
    specialties: toText(source.specialties),
    experience: toText(source.experience),
    availability: toText(source.availability) || DEFAULT_PROFILE.availability,
    website: toText(source.website),
  };
}

/** The API returns `id`, but normalise defensively so keys never collide. */
function normalizeRecord(record) {
  if (!record) return record;

  const { _id, ...rest } = record;

  return {
    ...rest,
    id: String(rest.id ?? _id ?? ""),
  };
}

async function readJson(response, fallbackMessage) {
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      payload?.message ||
      `${fallbackMessage} (HTTP ${response.status})`;
    throw new Error(message);
  }

  return payload ?? {};
}

function timeValue(value) {
  const time = new Date(value || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function monthKey(value) {
  if (!value) return "";
  return String(value).slice(0, 7);
}

export function TechnicianDataProvider({ children }) {
  const { data: session, isPending } = useSession();

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  const requestRef = useRef(null);

  const user = session?.user;
  const userId = user?.id;
  const userName = user?.name;
  const userEmail = user?.email;
  const userImage = user?.image;

  // Load technician data from MongoDB through the authenticated API route.
  // The initial `Promise.resolve()` keeps every state update asynchronous
  // relative to the effect that triggers the load.
  const fetchTechnicianData = useCallback(
    () =>
      Promise.resolve().then(async () => {
        if (!userId) {
          setProfile(DEFAULT_PROFILE);
          setServices([]);
          setBookings([]);
          setActivities([]);
          setLoading(false);
          setHydrated(true);
          return;
        }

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

          const data = await readJson(
            response,
            "Failed to load technician data."
          );

          if (controller.signal.aborted) return;

          setProfile(
            mergeProfile(data.profile, {
              name: userName,
              email: userEmail,
              image: userImage,
            })
          );
          setServices((data.services || []).map(normalizeRecord));
          setBookings((data.bookings || []).map(normalizeRecord));
          setActivities((data.activities || []).map(normalizeRecord));
        } catch (err) {
          if (err?.name === "AbortError" || controller.signal.aborted) return;

          setError(err.message || "Failed to load technician data.");
        } finally {
          if (!controller.signal.aborted) {
            setLoading(false);
            setHydrated(true);
          }
        }
      }),
    [userId, userName, userEmail, userImage]
  );

  useEffect(() => {
    if (isPending) return;

    fetchTechnicianData();
  }, [isPending, fetchTechnicianData]);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  // Update technician profile
  const updateProfile = async (values) => {
    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });

      const data = await readJson(response, "Failed to update profile.");

      setProfile((previous) =>
        mergeProfile(
          {
            ...previous,
            ...data.profile,
            // The account name/photo are synced through Better Auth, but these
            // keep the dashboard coherent until the session refreshes.
            name: toText(values?.name).trim() || data.profile?.name,
            image: toText(values?.image).trim() || data.profile?.image,
          },
          user
        )
      );

      return { success: true, data };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Add a new service.
  //
  // `NewServiceContent` calls this synchronously and renders the returned
  // object while the request is in flight, so a provisional record is
  // returned immediately. React state is only updated after the API succeeds.
  const addService = (serviceData) => {
    const provisional = {
      id: `pending-${Date.now()}`,
      ...serviceData,
      status: "pending",
      submittedAt: new Date().toISOString(),
      reviewedAt: "",
      rejectionReason: "",
      views: 0,
      bookingCount: 0,
    };

    (async () => {
      try {
        const response = await fetch(`${API_URL}/services`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(serviceData),
        });

        const data = await readJson(response, "Failed to add service.");
        const service = normalizeRecord(data.service);

        setServices((previous) => [service, ...previous]);
      } catch (err) {
        setError(err.message);
      }
    })();

    return provisional;
  };

  // Update an existing service
  const updateService = async (serviceId, values) => {
    try {
      const response = await fetch(`${API_URL}/services/${serviceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });

      const data = await readJson(response, "Failed to update service.");
      const service = normalizeRecord(data.service);

      setServices((previous) =>
        previous.map((item) => (item.id === serviceId ? service : item))
      );

      return { success: true, service };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Delete a service
  const deleteService = async (serviceId) => {
    try {
      const response = await fetch(`${API_URL}/services/${serviceId}`, {
        method: "DELETE",
        credentials: "same-origin",
      });

      await readJson(response, "Failed to delete service.");

      setServices((previous) =>
        previous.filter((item) => item.id !== serviceId)
      );

      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Update booking status
  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status }),
      });

      const data = await readJson(response, "Failed to update booking.");
      const booking = normalizeRecord(data.booking);

      setBookings((previous) =>
        previous.map((item) => (item.id === bookingId ? booking : item))
      );

      return { success: true, booking };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const acceptBooking = (bookingId) =>
    updateBookingStatus(bookingId, "accepted");

  const rejectBooking = (bookingId) =>
    updateBookingStatus(bookingId, "rejected");

  const startBooking = (bookingId) =>
    updateBookingStatus(bookingId, "in_progress");

  const completeBooking = (bookingId) =>
    updateBookingStatus(bookingId, "completed");

  // Refresh all technician data
  const refreshData = useCallback(
    () => fetchTechnicianData(),
    [fetchTechnicianData]
  );

  // Kept for ProfileContent compatibility. Real records are never reset;
  // this simply re-fetches the current MongoDB state.
  const resetMockData = useCallback(() => {
    fetchTechnicianData();
  }, [fetchTechnicianData]);

  const pendingBookings = useMemo(
    () =>
      bookings
        .filter((booking) => booking.status === "pending")
        .sort((a, b) => timeValue(b.createdAt) - timeValue(a.createdAt)),
    [bookings]
  );

  const activeBookings = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.status === "accepted" || booking.status === "in_progress"
        )
        .sort((a, b) => {
          if (a.status !== b.status) {
            return a.status === "in_progress" ? -1 : 1;
          }
          return timeValue(a.date) - timeValue(b.date);
        }),
    [bookings]
  );

  const completedBookings = useMemo(
    () =>
      bookings
        .filter((booking) => booking.status === "completed")
        .sort(
          (a, b) =>
            timeValue(b.completedAt || b.date) -
            timeValue(a.completedAt || a.date)
        ),
    [bookings]
  );

  const stats = useMemo(() => {
    const approvedServices = services.filter(
      (service) => service.status === "approved"
    ).length;
    const pendingServices = services.filter(
      (service) => service.status === "pending"
    ).length;
    const rejectedServices = services.filter(
      (service) => service.status === "rejected"
    ).length;

    const pendingRequests = bookings.filter(
      (booking) => booking.status === "pending"
    ).length;
    const activeBookingCount = bookings.filter(
      (booking) =>
        booking.status === "accepted" || booking.status === "in_progress"
    ).length;

    const sum = (items) =>
      items.reduce((total, item) => total + (Number(item.amount) || 0), 0);

    const completedItems = bookings.filter(
      (booking) => booking.status === "completed"
    );

    const completedRevenue = sum(completedItems);
    const activeRevenue = sum(
      bookings.filter(
        (booking) =>
          booking.status === "accepted" || booking.status === "in_progress"
      )
    );
    const pendingRevenue = sum(
      bookings.filter((booking) => booking.status === "pending")
    );

    const currentMonth = monthKey(new Date().toISOString());
    const monthlyEarnings = sum(
      completedItems.filter(
        (booking) => monthKey(booking.completedAt || booking.date) === currentMonth
      )
    );

    return {
      totalServices: services.length,
      approvedServices,
      pendingServices,
      rejectedServices,
      totalBookings: bookings.length,
      pendingRequests,
      activeBookingCount,
      completedBookings: completedItems.length,
      completedRevenue,
      activeRevenue,
      pendingRevenue,
      monthlyEarnings,
      averageBooking:
        completedItems.length > 0
          ? completedRevenue / completedItems.length
          : 0,
    };
  }, [services, bookings]);

  const value = {
    profile,
    sessionUser: user ?? null,
    services,
    bookings,
    activities,
    loading,
    error,
    hydrated,
    stats,
    pendingBookings,
    activeBookings,
    completedBookings,

    updateProfile,
    addService,
    updateService,
    deleteService,
    updateBookingStatus,
    acceptBooking,
    rejectBooking,
    startBooking,
    completeBooking,
    refreshData,
    resetMockData,
  };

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
      "useTechnicianData must be used inside TechnicianDataProvider"
    );
  }

  return context;
}
