import { FaCircleCheck, FaShieldHalved } from "react-icons/fa6";

import ServicesBrowser from "@/components/services/ServicesBrowser";
import { getApprovedServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services — FixMate",
  description:
    "Browse approved device and home appliance repair services from FixMate technicians.",
};

export default async function ServicesPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const initialSearch =
    typeof resolved.search === "string" ? resolved.search : "";

  let services = [];
  let loadError = "";

  try {
    services = await getApprovedServices();
  } catch (error) {
    console.error("Failed to load public services:", error);
    loadError = "Services could not be loaded right now. Please try again shortly.";
  }

  return (
    <div className="bg-slate-50/60">
      <section className="border-b border-slate-200/70 bg-linear-to-b from-white via-brand-50/40 to-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm">
            <FaShieldHalved className="h-3.5 w-3.5" aria-hidden="true" />
            Admin-approved marketplace
          </span>

          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find the right repair service for your device or home
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Every service listed here has been reviewed and approved by FixMate.
            Compare technicians, check pricing, and book the repair that fits
            your needs.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <FaCircleCheck
                className="h-3.5 w-3.5 text-emerald-500"
                aria-hidden="true"
              />
              Approved services only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FaCircleCheck
                className="h-3.5 w-3.5 text-emerald-500"
                aria-hidden="true"
              />
              Real technician pricing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FaCircleCheck
                className="h-3.5 w-3.5 text-emerald-500"
                aria-hidden="true"
              />
              Book online in minutes
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {loadError ? (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {loadError}
          </div>
        ) : null}

        <ServicesBrowser services={services} initialSearch={initialSearch} />
      </section>
    </div>
  );
}
