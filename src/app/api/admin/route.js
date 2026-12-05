import { requireAdmin } from "@/lib/auth-guards";
import { getDb, serializeDocument } from "@/lib/db";
import { getTechnicianMap } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const db = getDb();

    const [serviceDocuments, userDocuments, bookingDocuments] =
      await Promise.all([
        db
          .collection("services")
          .find({})
          .sort({ submittedAt: -1, createdAt: -1 })
          .toArray(),
        db
          .collection("user")
          .find({})
          .project({
            name: 1,
            email: 1,
            image: 1,
            role: 1,
            emailVerified: 1,
            createdAt: 1,
          })
          .sort({ createdAt: -1 })
          .toArray(),
        db.collection("bookings").find({}).sort({ createdAt: -1 }).toArray(),
      ]);

    const technicians = await getTechnicianMap([
      ...serviceDocuments.map((service) => service.technicianId),
      ...bookingDocuments.map((booking) => booking.technicianId),
    ]);

    const services = serviceDocuments.map((service) => {
      const technician = technicians.get(String(service.technicianId || ""));

      return {
        ...serializeDocument(service),
        technicianName: technician?.name || "FixMate technician",
        technicianEmail: technician?.email || "",
        technicianImage: technician?.image || "",
      };
    });

    const bookings = bookingDocuments.map((booking) => {
      const technician = technicians.get(String(booking.technicianId || ""));

      return {
        ...serializeDocument(booking),
        technicianName:
          technician?.name ||
          booking.technicianName ||
          "Unassigned technician",
      };
    });

    return Response.json({
      services,
      users: userDocuments.map(serializeDocument),
      bookings,
    });
  } catch (error) {
    console.error("GET /api/admin failed:", error);
    return Response.json(
      { error: "Unable to load admin data." },
      { status: 500 }
    );
  }
}
