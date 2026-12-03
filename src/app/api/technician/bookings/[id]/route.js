import { headers } from "next/headers";
import { MongoClient, ObjectId } from "mongodb";

import { auth } from "@/lib/auth";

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

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;

function toObjectId(value) {
  if (typeof value !== "string" || !OBJECT_ID_PATTERN.test(value)) {
    return null;
  }

  return new ObjectId(value);
}

const ALLOWED_TRANSITIONS = {
  pending: ["accepted", "rejected", "cancelled"],
  accepted: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
};

const STATUS_TIMESTAMP = {
  accepted: "acceptedAt",
  rejected: "rejectedAt",
  in_progress: "startedAt",
  completed: "completedAt",
  cancelled: "cancelledAt",
};

export async function PATCH(request, { params }) {
  const session = await getTechnicianSession();

  if (!session?.user) {
    return jsonError("Authentication required.", 401);
  }

  if (String(session.user.role || "").toLowerCase() !== "technician") {
    return jsonError("Technician access required.", 403);
  }

  const { id } = await params;
  const objectId = toObjectId(id);

  if (!objectId) {
    return jsonError("Invalid booking id.", 400);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const status = typeof body?.status === "string" ? body.status : "";

  if (!STATUS_TIMESTAMP[status]) {
    return jsonError("A valid booking status is required.", 400);
  }

  const { user } = session;

  try {
    const db = getDb();
    const bookings = db.collection("bookings");

    const booking = await bookings.findOne({
      _id: objectId,
      technicianId: user.id,
    });

    if (!booking) {
      return jsonError("Booking not found.", 404);
    }

    const nextStatuses = ALLOWED_TRANSITIONS[booking.status] || [];

    if (!nextStatuses.includes(status)) {
      return jsonError(
        `A booking in "${booking.status}" status cannot be moved to "${status}".`,
        409
      );
    }

    const now = new Date();
    const timestampField = STATUS_TIMESTAMP[status];

    const result = await bookings.updateOne(
      {
        _id: objectId,
        technicianId: user.id,
        status: booking.status,
      },
      {
        $set: {
          status,
          [timestampField]: now,
          updatedAt: now,
        },
      }
    );

    if (result.matchedCount === 0) {
      return jsonError(
        "The booking changed before it could be updated. Please refresh.",
        409
      );
    }

    const updatedBooking = await bookings.findOne({
      _id: objectId,
      technicianId: user.id,
    });

    return Response.json({ booking: serialize(updatedBooking) });
  } catch (error_) {
    console.error("PATCH /api/technician/bookings/[id] failed:", error_);
    return jsonError("Unable to update the booking.", 500);
  }
}
