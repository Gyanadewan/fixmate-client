import { requireAdmin } from "@/lib/auth-guards";
import { getDb, serializeDocument, toObjectId } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const { id } = await params;
  const objectId = toObjectId(id);

  if (!objectId) {
    return Response.json({ error: "Invalid service id." }, { status: 400 });
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const action = body?.action;

  if (action !== "approve" && action !== "reject") {
    return Response.json(
      { error: 'Action must be "approve" or "reject".' },
      { status: 400 }
    );
  }

  const rejectionReason =
    typeof body?.rejectionReason === "string"
      ? body.rejectionReason.trim()
      : "";

  if (action === "reject" && !rejectionReason) {
    return Response.json(
      { error: "Please provide a reason for rejecting this service." },
      { status: 400 }
    );
  }

  if (rejectionReason.length > 500) {
    return Response.json(
      { error: "The rejection reason must be 500 characters or fewer." },
      { status: 400 }
    );
  }

  try {
    const services = getDb().collection("services");
    const now = new Date();

    const update =
      action === "approve"
        ? {
            status: "approved",
            reviewedAt: now,
            rejectionReason: "",
            updatedAt: now,
          }
        : {
            status: "rejected",
            reviewedAt: now,
            rejectionReason,
            updatedAt: now,
          };

    const result = await services.updateOne(
      { _id: objectId },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return Response.json({ error: "Service not found." }, { status: 404 });
    }

    const service = await services.findOne({ _id: objectId });

    return Response.json({ service: serializeDocument(service) });
  } catch (error) {
    console.error("PATCH /api/admin/services/[id] failed:", error);
    return Response.json(
      { error: "Unable to update the service." },
      { status: 500 }
    );
  }
}
