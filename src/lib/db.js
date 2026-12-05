import { MongoClient, ObjectId } from "mongodb";

/**
 * Shared MongoDB access for the FixMate App Router routes and server pages.
 * The client is cached on `globalThis` so development hot reloads do not open
 * a new connection pool for every request.
 */
let cachedDb = null;

export function getDb() {
  if (cachedDb) return cachedDb;

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!globalThis.__fixmateMongoClient) {
    globalThis.__fixmateMongoClient = new MongoClient(uri);
  }

  cachedDb = globalThis.__fixmateMongoClient.db("fixmate");

  return cachedDb;
}

export function toObjectId(value) {
  if (value instanceof ObjectId) return value;
  if (typeof value !== "string" || !/^[a-f0-9]{24}$/i.test(value)) {
    return null;
  }

  return new ObjectId(value);
}

export function serializeDocument(document) {
  if (!document) return null;

  const { _id, ...rest } = document;

  return { ...rest, id: String(_id) };
}
