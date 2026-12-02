/**
 * Role metadata used by the navbar account UI.
 * This is presentation config only — it does not perform authentication.
 */

export const DASHBOARD_PATHS = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
  admin: "/dashboard/admin",
};

const ROLE_META = {
  customer: {
    label: "Customer",
    dashboard: DASHBOARD_PATHS.customer,
    badge: "bg-brand-50 text-brand-700 ring-brand-200",
    dot: "bg-brand-500",
  },
  technician: {
    label: "Technician",
    dashboard: DASHBOARD_PATHS.technician,
    badge: "bg-accent-50 text-accent-700 ring-accent-200",
    dot: "bg-accent-500",
  },
  admin: {
    label: "Admin",
    dashboard: DASHBOARD_PATHS.admin,
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
};

export function getRoleMeta(role) {
  const key = typeof role === "string" ? role.toLowerCase() : "";
  return ROLE_META[key] ?? ROLE_META.customer;
}
