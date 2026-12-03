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

function isImageSource(value) {
  return (
    /^https?:\/\/\S+$/i.test(value) ||
    /^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i.test(value)
  );
}

function validateText(value, field, { min = 0, max }) {
  if (typeof value !== "string") {
    return { error: `${field} must be a string.` };
  }

  const trimmed = value.trim();

  if (trimmed.length < min || trimmed.length > max) {
    return {
      error:
        min > 0
          ? `${field} must be between ${min} and ${max} characters.`
          : `${field} must be ${max} characters or fewer.`,
    };
  }

  return { value: trimmed };
}

function validateServicePatch(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A JSON object body is required." };
  }

  const values = {};

  if (body.title !== undefined) {
    const result = validateText(body.title, "title", { min: 5, max: 120 });
    if (result.error) return result;
    values.title = result.value;
  }

  if (body.category !== undefined) {
    const result = validateText(body.category, "category", {
      min: 2,
      max: 80,
    });
    if (result.error) return result;
    values.category = result.value;
  }

  if (body.description !== undefined) {
    const result = validateText(body.description, "description", {
      min: 30,
      max: 5000,
    });
    if (result.error) return result;
    values.description = result.value;
  }

  if (body.location !== undefined) {
    const result = validateText(body.location, "location", {
      min: 2,
      max: 160,
    });
    if (result.error) return result;
    values.location = result.value;
  }

  if (body.experience !== undefined) {
    const result = validateText(body.experience, "experience", { max: 100 });
    if (result.error) return result;
    values.experience = result.value;
  }

  if (body.price !== undefined) {
    const price = Number(body.price);

    if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
      return { error: "price must be a number greater than 0." };
    }

    values.price = price;
  }

  if (body.image !== undefined) {
    const image = typeof body.image === "string" ? body.image.trim() : "";

    if (image.length > 2000000 || !isImageSource(image)) {
      return {
        error: "image must be an http(s) URL or an uploaded image data URL.",
      };
    }

    values.image = image;
  }

  if (Object.keys(values).length === 0) {
    return { error: "No service fields were provided." };
  }

  return { values };
}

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
    return jsonError("Invalid service id.", 400);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const { values, error } = validateServicePatch(body);

  if (error) {
    return jsonError(error, 400);
  }

  const { user } = session;

  try {
    const db = getDb();
    const services = db.collection("services");
    const now = new Date();

    const result = await services.updateOne(
      { _id: objectId, technicianId: user.id },
      {
        $set: {
          ...values,
          status: "pending",
          submittedAt: now,
          reviewedAt: null,
          rejectionReason: "",
          updatedAt: now,
        },
      }
    );

    if (result.matchedCount === 0) {
      return jsonError("Service not found.", 404);
    }

    const service = await services.findOne({
      _id: objectId,
      technicianId: user.id,
    });

    return Response.json({ service: serialize(service) });
  } catch (error_) {
    console.error("PATCH /api/technician/services/[id] failed:", error_);
    return jsonError("Unable to update the service.", 500);
  }
}

export async function DELETE(_request, { params }) {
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
    return jsonError("Invalid service id.", 400);
  }

  const { user } = session;

  try {
    const db = getDb();

    const result = await db
      .collection("services")
      .deleteOne({ _id: objectId, technicianId: user.id });

    if (result.deletedCount === 0) {
      return jsonError("Service not found.", 404);
    }

    return Response.json({ success: true, id });
  } catch (error_) {
    console.error("DELETE /api/technician/services/[id] failed:", error_);
    return jsonError("Unable to delete the service.", 500);
  }
}
