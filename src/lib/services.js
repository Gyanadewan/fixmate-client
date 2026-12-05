import { getDb, serializeDocument, toObjectId } from "@/lib/db";

function uniqueTechnicianIds(ids) {
  return [
    ...new Set(
      ids
        .map((id) => (id ? String(id) : ""))
        .filter((id) => /^[a-f0-9]{24}$/i.test(id))
    ),
  ];
}

/**
 * Looks up technician account details for a list of service/booking records.
 * Returns a Map keyed by the string id stored in `technicianId`.
 */
export async function getTechnicianMap(ids = []) {
  const objectIds = uniqueTechnicianIds(ids).map((id) => toObjectId(id));

  if (objectIds.length === 0) return new Map();

  const documents = await getDb()
    .collection("user")
    .find({ _id: { $in: objectIds } })
    .project({ name: 1, email: 1, image: 1 })
    .toArray();

  return new Map(
    documents.map((document) => [
      String(document._id),
      {
        name: document.name || "",
        email: document.email || "",
        image: document.image || "",
      },
    ])
  );
}

function withTechnician(service, technicians) {
  const technician = technicians.get(String(service.technicianId || "")) || {};

  return {
    ...serializeDocument(service),
    technicianName: technician.name || "FixMate technician",
    technicianImage: technician.image || "",
  };
}

export async function getApprovedServices({ limit = 0 } = {}) {
  let cursor = getDb()
    .collection("services")
    .find({ status: "approved" })
    .sort({ reviewedAt: -1, submittedAt: -1, createdAt: -1 });

  if (limit > 0) cursor = cursor.limit(limit);

  const documents = await cursor.toArray();
  const technicians = await getTechnicianMap(
    documents.map((document) => document.technicianId)
  );

  return documents.map((document) => withTechnician(document, technicians));
}

export async function getApprovedServiceById(id) {
  const objectId = toObjectId(id);

  if (!objectId) return null;

  const document = await getDb()
    .collection("services")
    .findOne({ _id: objectId, status: "approved" });

  if (!document) return null;

  const technicians = await getTechnicianMap([document.technicianId]);

  return withTechnician(document, technicians);
}
