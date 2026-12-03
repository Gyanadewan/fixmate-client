import { headers } from "next/headers";
import { redirect } from "next/navigation";

import TechnicianDashboardShell from "@/components/dashboard/technician/TechnicianDashboardShell";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Technician Dashboard",
    template: "%s — FixMate Technician",
  },
  description:
    "Manage your FixMate services, booking requests, active jobs, earnings, and technician profile.",
};

export default async function TechnicianDashboardLayout({ children }) {
  let session = null;

  try {
    session = await auth.api.getSession({ headers: await headers() });
  } catch {
    // A failed session lookup (for example, the database being unavailable)
    // is treated as unauthenticated instead of crashing the layout.
    session = null;
  }

  if (!session?.user) {
    redirect("/sign-in");
  }

  const role = String(session.user.role || "customer").toLowerCase();

  if (role !== "technician") {
    redirect("/");
  }

  const user = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image || "",
    role,
    emailVerified: Boolean(session.user.emailVerified),
    createdAt: session.user.createdAt
      ? new Date(session.user.createdAt).toISOString()
      : "",
  };

  return (
    <TechnicianDashboardShell user={user}>{children}</TechnicianDashboardShell>
  );
}
