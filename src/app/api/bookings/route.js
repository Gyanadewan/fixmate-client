import { getAuthSession, getUserRole } from "@/lib/auth-guards";
import { getDb, toObjectId } from "@/lib/db";

export const dynamic = "force-dynamic";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function POST(request) {
  const session = await getAuthSession();

  if (!session?.user) {
    return Response.json(
      { error: "Please sign in to book a service." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user) !== "customer") {
    return Response.json(
      { error: "Only customer accounts can book services." },
      { status: 403 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const serviceId = typeof body?.serviceId === "string" ? body.serviceId : "";
  const objectId = toObjectId(serviceId);
  const date = typeof body?.date === "string" ? body.date.trim() : "";
  const time = typeof body?.time === "string" ? body.time.trim() : "";
  const address = typeof body?.address === "string" ? body.address.trim() : "";
  const notes = typeof body?.notes === "string" ? body.notes.trim() : "";

  if (!objectId) {
    return Response.json({ error: "Invalid service id." }, { status: 400 });
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime())) {
    return Response.json(
      { error: "Please choose a valid booking date." },
      { status: 400 }
    );
  }

  if (date < new Date().toISOString().slice(0, 10)) {
    return Response.json(
      { error: "Please choose today or a future date." },
      { status: 400 }
    );
  }

  if (!TIME_PATTERN.test(time)) {
    return Response.json(
      { error: "Please choose a valid booking time." },
      { status: 400 }
    );
  }

  if (address.length < 5) {
    return Response.json(
      { error: "Please enter the service address." },
      { status: 400 }
    );
  }

  if (address.length > 300) {
    return Response.json(
      { error: "The address must be 300 characters or fewer." },
      { status: 400 }
    );
  }

  if (notes.length > 1000) {
    return Response.json(
      { error: "Notes must be 1000 characters or fewer." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const services = db.collection("services");
    const service = await services.findOne({
      _id: objectId,
      status: "approved",
    });

    if (!service) {
      return Response.json(
        { error: "This service is not available for booking." },
        { status: 404 }
      );
    }

    const now = new Date();
    const { user } = session;

    const booking = {
      serviceId: String(service._id),
      serviceTitle: service.title || "Service",
      technicianId: service.technicianId || "",
      technicianName: "",
      amount: Number(service.price) || 0,
      customer: {
        id: user.id,
        name: user.name || "",
        email: user.email || "",
        image: user.image || "",
      },
      date,
      time,
      address,
      notes,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("bookings").insertOne(booking);

    await services.updateOne(
      { _id: service._id },
      { $inc: { bookingCount: 1 }, $set: { updatedAt: now } }
    );

    const { _id, ...savedBooking } = booking;

    return Response.json(
      {
        booking: {
          ...savedBooking,
          id: String(result.insertedId),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings failed:", error);
    return Response.json(
      { error: "Unable to create the booking. Please try again." },
      { status: 500 }
    );
  }
}
