import { redirect } from "next/navigation";

/**
 * Compatibility alias for the existing technician sign-up redirect.
 * The real dashboard (and its auth guard) lives at /dashboard/technician.
 */
export default function TechnicianDashboardAliasPage() {
  redirect("/dashboard/technician");
}
