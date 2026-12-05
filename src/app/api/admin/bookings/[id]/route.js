import { requireAdmin } from "@/lib/auth-guards";
import { getDb, serializeDocument, toObjectId } from "@/lib/db";

export const dynamic = "force-dynamic";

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
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const { id } = await params;
  const objectId = toObjectId(id);

  if (!objectId) {
    return Response.json({ error: "Invalid booking id." }, { status: 400 });
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const status = typeof body?.status === "string" ? body.status : "";

  if (!STATUS_TIMESTAMP[status]) {
    return Response.json(
      { error: "A valid booking status is required." },
      { status: 400 }
    );
  }

  try {
    const bookings = getDb().collection("bookings");
    const booking = await bookings.findOne({ _id: objectId });

    if (!booking) {
      return Response.json({ error: "Booking not found." }, { status: 404 });
    }

    const nextStatuses = ALLOWED_TRANSITIONS[booking.status] || [];

    if (!nextStatuses.includes(status)) {
      return Response.json(
        {
          error: `A booking in "${booking.status}" status cannot be moved to "${status}".`,
        },
        { status: 409 }
      );
    }

    const now = new Date();

    const result = await bookings.updateOne(
      { _id: objectId, status: booking.status },
      {
        $set: {
          status,
          [STATUS_TIMESTAMP[status]]: now,
          updatedAt: now,
        },
      }
    );

    if (result.matchedCount === 0) {
      return Response.json(
        { error: "The booking changed before it could be updated. Refresh and try again." },
        { status: 409 }
      );
    }

    const updated = await bookings.findOne({ _id: objectId });

    return Response.json({ booking: serializeDocument(updated) });
  } catch (error) {
    console.error("PATCH /api/admin/bookings/[id] failed:", error);
    return Response.json(
      { error: "Unable to update the booking." },
      { status: 500 }
    );
  }
}
