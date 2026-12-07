import Link from "next/link";
import {
  FaArrowRight,
  FaLocationDot,
  FaScrewdriverWrench,
} from "react-icons/fa6";

import ServiceImage from "@/components/dashboard/technician/ui/ServiceImage";
import { formatCurrency } from "@/lib/technician/utils";

export default function ServiceCard({ service }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative h-44 overflow-hidden">
        <ServiceImage
          src={service.image}
          alt={service.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
          iconClassName="h-8 w-8"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-700 shadow-sm backdrop-blur">
          {service.category || "Service"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-1 text-base font-semibold tracking-tight text-slate-900">
          {service.title}
        </h2>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {service.description}
        </p>

        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
          <p className="flex items-center gap-1.5">
            <FaScrewdriverWrench
              className="h-3 w-3 text-slate-400"
              aria-hidden="true"
            />
            <span className="truncate">{service.technicianName}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <FaLocationDot
              className="h-3 w-3 text-slate-400"
              aria-hidden="true"
            />
            <span className="truncate">{service.location || "Location on request"}</span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Starting from
            </p>
            <p className="text-lg font-bold tracking-tight text-slate-900">
              {formatCurrency(service.price)}
            </p>
          </div>

          <Link
            href={`/services/${service._id}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Details
            <FaArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
