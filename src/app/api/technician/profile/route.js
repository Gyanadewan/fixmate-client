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

const TEXT_FIELDS = {
  phone: 40,
  location: 120,
  bio: 2000,
  specialties: 500,
  experience: 100,
  availability: 60,
  website: 300,
};

function validateProfilePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A JSON object body is required." };
  }

  const values = {};

  for (const [field, maxLength] of Object.entries(TEXT_FIELDS)) {
    if (body[field] === undefined) continue;

    if (typeof body[field] !== "string") {
      return { error: `${field} must be a string.` };
    }

    const value = body[field].trim();

    if (value.length > maxLength) {
      return { error: `${field} must be ${maxLength} characters or fewer.` };
    }

    values[field] = value;
  }

  if (values.website && !/^https?:\/\/\S+$/i.test(values.website)) {
    return { error: "website must be a valid http(s) URL." };
  }

  if (Object.keys(values).length === 0) {
    return { error: "No profile fields were provided." };
  }

  return { values };
}

let profileIndexPromise = null;

function ensureProfileIndex(db) {
  if (!profileIndexPromise) {
    profileIndexPromise = db
      .collection("technicianProfiles")
      .createIndex({ userId: 1 }, { unique: true })
      .catch((error) => {
        profileIndexPromise = null;
        throw error;
      });
  }

  return profileIndexPromise;
}

export async function PATCH(request) {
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

  const { values, error } = validateProfilePayload(body);

  if (error) {
    return jsonError(error, 400);
  }

  const { user } = session;

  try {
    const db = getDb();
    const profiles = db.collection("technicianProfiles");

    await ensureProfileIndex(db);

    const now = new Date();

    await profiles.updateOne(
      { userId: user.id },
      {
        $set: {
          ...values,
          userId: user.id,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const profileDocument = await profiles.findOne({ userId: user.id });

    return Response.json({
      profile: {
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
      },
    });
  } catch (error_) {
    console.error("PATCH /api/technician/profile failed:", error_);
    return jsonError("Unable to update the technician profile.", 500);
  }
}
