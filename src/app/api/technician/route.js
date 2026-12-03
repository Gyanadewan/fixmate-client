import { headers } from "next/headers";
import { MongoClient } from "mongodb";

import { auth } from "@/lib/auth";

/**
 * The project connects to MongoDB inside `src/lib/auth.js`, which does not
 * export its client. These technician routes are not allowed to modify that
 * file, so the same database ("fixmate") is reached through a small cached
 * client here.
 */
let cachedDb = null;

function getDb() {
  if (cachedDb) return cachedDb;

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!globalThis.__fixmateTechnicianMongoClient) {
    globalThis.__fixmateTechnicianMongoClient = new MongoClient(uri);
  }

  cachedDb = globalThis.__fixmateTechnicianMongoClient.db("fixmate");

  return cachedDb;
}

function jsonError(message, status) {
  return Response.json({ error: message }, { status });
}

function serialize(document) {
  if (!document) return null;

  const { _id, ...rest } = document;

  return { ...rest, id: String(_id) };
}

async function getTechnicianSession() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    return session;
  } catch {
    return null;
  }
}

function toIso(value) {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

/**
 * Activities are a read model derived from the technician's own MongoDB
 * service and booking documents, so no mock/local data is involved.
 */
function deriveActivities(services, bookings) {
  const activities = [];

  services.forEach((service) => {
    activities.push({
      id: `service-submitted:${service.id}`,
      kind: "service_submitted",
      title: `${service.title} submitted for review`,
      description: "Your service is waiting for admin approval.",
      at: toIso(service.submittedAt),
    });

    if (service.status === "approved" && service.reviewedAt) {
      activities.push({
        id: `service-approved:${service.id}`,
        kind: "service_approved",
        title: `${service.title} was approved`,
        description: "The service is now visible to customers.",
        at: toIso(service.reviewedAt),
      });
    }

    if (service.status === "rejected" && service.reviewedAt) {
      activities.push({
        id: `service-rejected:${service.id}`,
        kind: "service_rejected",
        title: `${service.title} needs changes`,
        description:
          service.rejectionReason || "An admin requested changes.",
        at: toIso(service.reviewedAt),
      });
    }
  });

  bookings.forEach((booking) => {
    const customerName = booking.customer?.name || "a customer";
    const serviceTitle = booking.serviceTitle || "your service";

    activities.push({
      id: `booking-request:${booking.id}`,
      kind: "booking_request",
      title: `New booking request from ${customerName}`,
      description: serviceTitle,
      at: toIso(booking.createdAt),
    });

    if (booking.acceptedAt) {
      activities.push({
        id: `booking-accepted:${booking.id}`,
        kind: "booking_accepted",
        title: `Booking accepted for ${customerName}`,
        description: serviceTitle,
        at: toIso(booking.acceptedAt),
      });
    }

    if (booking.startedAt) {
      activities.push({
        id: `booking-started:${booking.id}`,
        kind: "booking_started",
        title: `Job started for ${customerName}`,
        description: serviceTitle,
        at: toIso(booking.startedAt),
      });
    }

    if (booking.rejectedAt) {
      activities.push({
        id: `booking-rejected:${booking.id}`,
        kind: "booking_rejected",
        title: `Booking declined for ${customerName}`,
        description: serviceTitle,
        at: toIso(booking.rejectedAt),
      });
    }

    if (booking.completedAt) {
      activities.push({
        id: `booking-completed:${booking.id}`,
        kind: "booking_completed",
        title: `Booking completed for ${customerName}`,
        description: `${serviceTitle}${
          booking.amount ? ` · $${Number(booking.amount)} earned` : ""
        }`,
        at: toIso(booking.completedAt),
      });
    }
  });

  return activities
    .filter((activity) => activity.at)
    .sort((first, second) => second.at.localeCompare(first.at))
    .slice(0, 20);
}

export async function GET() {
  const session = await getTechnicianSession();

  if (!session?.user) {
    return jsonError("Authentication required.", 401);
  }

  if (String(session.user.role || "").toLowerCase() !== "technician") {
    return jsonError("Technician access required.", 403);
  }

  const { user } = session;

  try {
    const db = getDb();

    const [profileDocument, serviceDocuments, bookingDocuments] =
      await Promise.all([
        db.collection("technicianProfiles").findOne({ userId: user.id }),
        db
          .collection("services")
          .find({ technicianId: user.id })
          .sort({ submittedAt: -1 })
          .toArray(),
        db
          .collection("bookings")
          .find({ technicianId: user.id })
          .sort({ createdAt: -1 })
          .toArray(),
      ]);

    const services = serviceDocuments.map(serialize);
    const bookings = bookingDocuments.map(serialize);

    const profile = {
      name: profileDocument?.name || user.name || "",
      email: user.email || "",
      image: profileDocument?.image || user.image || "",
      phone: profileDocument?.phone || "",
      location: profileDocument?.location || "",
      bio: profileDocument?.bio || "",
      specialties: profileDocument?.specialties || "",
      experience: profileDocument?.experience || "",
      availability: profileDocument?.availability || "Available",
      website: profileDocument?.website || "",
    };

    return Response.json({
      profile,
      services,
      bookings,
      activities: deriveActivities(services, bookings),
    });
  } catch (error) {
    console.error("GET /api/technician failed:", error);
    return jsonError("Unable to load technician data.", 500);
  }
}
