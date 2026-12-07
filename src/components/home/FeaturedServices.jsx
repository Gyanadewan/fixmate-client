import Link from "next/link";
import { FaArrowRight, FaCircleCheck } from "react-icons/fa6";

import ServiceCard from "@/components/services/ServiceCard";
import { getApprovedServices } from "@/lib/services";

export default async function FeaturedServices() {
  let services = [];

  try {
    services = await getApprovedServices({ limit: 6 });
  } catch (error) {
    console.error("Failed to load featured services:", error);
    return null;
  }

  if (services.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
            <FaCircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Admin-approved services
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-gray-200 sm:text-3xl">
            Book a repair you can trust
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            These services have been reviewed by FixMate and are ready to book
            with a verified technician.
          </p>
        </div>

        <Link
          href="/services"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          View all services
          <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service._id} service={service} />
        ))}
      </div>
    </section>
  );
}
