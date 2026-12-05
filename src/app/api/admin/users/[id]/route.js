import { requireAdmin } from "@/lib/auth-guards";
import { getDb, serializeDocument, toObjectId } from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set(["customer", "technician", "admin"]);

export async function PATCH(request, { params }) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const { id } = await params;
  const objectId = toObjectId(id);

  if (!objectId) {
    return Response.json({ error: "Invalid user id." }, { status: 400 });
  }

  if (String(guard.session.user.id) === String(id)) {
    return Response.json(
      { error: "You cannot change your own admin role." },
      { status: 400 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const role = typeof body?.role === "string" ? body.role.toLowerCase() : "";

  if (!ALLOWED_ROLES.has(role)) {
    return Response.json(
      { error: "Role must be customer, technician, or admin." },
      { status: 400 }
    );
  }

  try {
    const users = getDb().collection("user");
    const now = new Date();

    const result = await users.updateOne(
      { _id: objectId },
      { $set: { role, updatedAt: now } }
    );

    if (result.matchedCount === 0) {
      return Response.json({ error: "User not found." }, { status: 404 });
    }

    const user = await users.findOne(
      { _id: objectId },
      {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          emailVerified: 1,
          createdAt: 1,
        },
      }
    );

    return Response.json({ user: serializeDocument(user) });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] failed:", error);
    return Response.json(
      { error: "Unable to update the user role." },
      { status: 500 }
    );
  }
}
