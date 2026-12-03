/**
 * Presentation helpers shared by the technician dashboard.
 *
 * Nothing here performs authentication or talks to a backend. Mock-data
 * calculations live in the dashboard data provider.
 */

export const SERVICE_STATUS_META = {
  approved: {
    label: "Approved",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    icon: "approved",
  },
  pending: {
    label: "Pending",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    icon: "pending",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    icon: "rejected",
  },
};

export const BOOKING_STATUS_META = {
  pending: {
    label: "Pending",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  accepted: {
    label: "Accepted",
    badge: "bg-brand-50 text-brand-700 ring-brand-200",
    dot: "bg-brand-500",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
  completed: {
    label: "Completed",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
};

export function getServiceStatusMeta(status) {
  return SERVICE_STATUS_META[status] ?? SERVICE_STATUS_META.pending;
}

export function getBookingStatusMeta(status) {
  return BOOKING_STATUS_META[status] ?? BOOKING_STATUS_META.pending;
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(Number(value)) ? Number(value) : 0);
}

export function formatDate(value, fallback = "—") {
  if (!value) return fallback;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(value, fallback = "—") {
  if (!value) return fallback;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

/** Turns "14:30" into "2:30 PM". */
export function formatTime(value, fallback = "—") {
  if (!value) return fallback;

  const [hoursRaw, minutesRaw] = String(value).split(":");
  const hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return fallback;

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function getInitials(name) {
  const initials = String(name || "Technician")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return initials || "T";
}

export function getFirstName(name) {
  return String(name || "there").trim().split(/\s+/)[0] || "there";
}

export function monthKey(value) {
  if (!value) return "";
  return String(value).slice(0, 7);
}

export function monthLabel(key) {
  const [year, month] = String(key).split("-").map(Number);
  if (!year || !month) return key;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

/**
 * Returns the last `count` months (including the current one) with totals from
 * completed bookings. The shape is stable, so charts can render zero months.
 */
export function getMonthlyEarnings(bookings, count = 6) {
  const completed = bookings.filter((booking) => booking.status === "completed");
  const now = new Date();
  const months = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

    months.push({
      key,
      label: monthLabel(key),
      total: 0,
      bookings: 0,
    });
  }

  const byKey = new Map(months.map((month) => [month.key, month]));

  completed.forEach((booking) => {
    const key = monthKey(booking.completedAt || booking.date);
    const month = byKey.get(key);

    if (month) {
      month.total += Number(booking.amount) || 0;
      month.bookings += 1;
    }
  });

  return months;
}

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
