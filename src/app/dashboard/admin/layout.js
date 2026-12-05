import { redirect } from "next/navigation";

import AdminDashboardShell from "@/components/dashboard/admin/AdminDashboardShell";
import { getRoleMeta } from "@/components/shared/roles";
import { getAuthSession, getUserRole } from "@/lib/auth-guards";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s — FixMate Admin",
  },
  description:
    "Review services, manage users, monitor bookings, and track platform payments.",
};

export default async function AdminDashboardLayout({ children }) {
  const session = await getAuthSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const role = getUserRole(session.user);

  if (role !== "admin") {
    redirect(getRoleMeta(role).dashboard);
  }

  const user = {
    id: session.user.id,
    name: session.user.name || "",
    email: session.user.email || "",
    image: session.user.image || "",
    role,
  };

  return <AdminDashboardShell user={user}>{children}</AdminDashboardShell>;
}
