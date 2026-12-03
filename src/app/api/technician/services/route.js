import { headers } from "next/headers";
import { MongoClient } from "mongodb";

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

function isImageSource(value) {
  return (
    /^https?:\/\/\S+$/i.test(value) ||
    /^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i.test(value)
  );
}

function validateServicePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A JSON object body is required." };
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const category =
    typeof body.category === "string" ? body.category.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const location =
    typeof body.location === "string" ? body.location.trim() : "";
  const experience =
    typeof body.experience === "string" ? body.experience.trim() : "";
  const price = Number(body.price);

  if (title.length < 5 || title.length > 120) {
    return { error: "title must be between 5 and 120 characters." };
  }

  if (category.length < 2 || category.length > 80) {
    return { error: "category must be between 2 and 80 characters." };
  }

  if (description.length < 30 || description.length > 5000) {
    return { error: "description must be between 30 and 5000 characters." };
  }

  if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
    return { error: "price must be a number greater than 0." };
  }

  if (image.length > 2000000 || !isImageSource(image)) {
    return {
      error: "image must be an http(s) URL or an uploaded image data URL.",
    };
  }

  if (location.length < 2 || location.length > 160) {
    return { error: "location must be between 2 and 160 characters." };
  }

  if (experience.length > 100) {
    return { error: "experience must be 100 characters or fewer." };
  }

  return {
    values: {
      title,
      category,
      description,
      price,
      image,
      location,
      experience,
    },
  };
}

let servicesIndexPromise = null;

function ensureServicesIndex(db) {
  if (!servicesIndexPromise) {
    servicesIndexPromise = db
      .collection("services")
      .createIndex({ technicianId: 1, submittedAt: -1 })
      .catch((error) => {
        servicesIndexPromise = null;
        throw error;
      });
  }

  return servicesIndexPromise;
}

export async function POST(request) {
  const session = await getTechnicianSession();

  if (!session?.user) {
    return jsonError("Authentication required.", 401);
  }

  if (String(session.user.role || "").toLowerCase() !== "technician") {
    return jsonError("Technician access required.", 403);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const { values, error } = validateServicePayload(body);

  if (error) {
    return jsonError(error, 400);
  }

  const { user } = session;

  try {
    const db = getDb();
    const now = new Date();

    await ensureServicesIndex(db);

    const document = {
      ...values,
      technicianId: user.id,
      status: "pending",
      submittedAt: now,
      reviewedAt: null,
      rejectionReason: "",
      views: 0,
      bookingCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("services").insertOne(document);

    return Response.json(
      { service: serialize({ ...document, _id: result.insertedId }) },
      { status: 201 }
    );
  } catch (error_) {
    console.error("POST /api/technician/services failed:", error_);
    return jsonError("Unable to create the service.", 500);
  }
}
