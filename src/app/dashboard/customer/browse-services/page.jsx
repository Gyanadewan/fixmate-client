import Image from "next/image";
import Link from "next/link";
import { getApprovedServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function BrowseServicesPage() {
  const services = await getApprovedServices();

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">
            FixMate Services
          </p>

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Find the Right Repair Service
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-600">
            Explore our approved repair services and find trusted technicians
            for your home appliances and devices.
          </p>
        </div>

        {/* Services */}
        {services.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No services available
            </h2>
            <p className="mt-2 text-gray-500">
              Approved services will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Image */}
                <div className="relative h-52 w-full bg-gray-100">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt={service.title || "Repair service"}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      No Image Available
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                      {service.category || "General"}
                    </span>

                    <span className="font-bold text-blue-600">
                      ${service.price ?? 0}
                    </span>
                  </div>

                  <h2 className="mb-2 line-clamp-1 text-xl font-bold text-gray-900">
                    {service.title || "Untitled Service"}
                  </h2>

                  <p className="mb-4 line-clamp-2 min-h-12 text-sm text-gray-600">
                    {service.description || "Professional repair service."}
                  </p>

                  <div className="mb-5 space-y-2 text-sm text-gray-500">
                    <p>
                      <span className="font-medium text-gray-700">
                        Technician:
                      </span>{" "}
                      {service.technicianName || "Not available"}
                    </p>

                    <p>
                      <span className="font-medium text-gray-700">
                        Location:
                      </span>{" "}
                      {service.location || "Not specified"}
                    </p>
                  </div>

                  {/* Details Button */}
                  <Link
                    href={`/services/${service._id}`}
                    className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}