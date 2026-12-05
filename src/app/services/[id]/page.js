import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaArrowLeft,
  FaCalendarCheck,
  FaCircleCheck,
  FaEye,
  FaLocationDot,
  FaScrewdriverWrench,
  FaShieldHalved,
} from "react-icons/fa6";

import BookNowButton from "@/components/services/BookNowButton";
import ServiceImage from "@/components/dashboard/technician/ui/ServiceImage";
import { UserAvatar } from "@/components/shared/UserMenu";
import { getApprovedServiceById } from "@/lib/services";
import { formatCurrency, formatDate } from "@/lib/technician/utils";

export const dynamic = "force-dynamic";

const getService = cache(getApprovedServiceById);

export async function generateMetadata({ params }) {
  const { id } = await params;

  let service = null;

  try {
    service = await getService(id);
  } catch {
    service = null;
  }

  if (!service) {
    return {
      title: "Service not found — FixMate",
    };
  }

  return {
    title: `${service.title} — FixMate`,
    description: service.description
      ? String(service.description).slice(0, 155)
      : "Book an approved FixMate repair service.",
  };
}

export default async function ServiceDetailsPage({ params }) {
  const { id } = await params;

  let service = null;

  try {
    service = await getService(id);
  } catch (error) {
    console.error("Failed to load service details:", error);
  }

  if (!service) notFound();

  return (
    <div className="bg-slate-50/60">
      <div className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="transition-colors hover:text-brand-600">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/services"
              className="transition-colors hover:text-brand-600"
            >
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <span className="max-w-[16rem] truncate font-medium text-slate-700">
              {service.title}
            </span>
          </nav>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/services"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-600"
        >
          <FaArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to services
        </Link>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)] lg:items-start">
          <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
            <div className="relative h-64 sm:h-80 lg:h-96">
              <ServiceImage
                src={service.image}
                alt={service.title}
                className="h-full w-full"
                iconClassName="h-10 w-10"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
                {service.category || "Service"}
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 ring-inset">
                  <FaCircleCheck className="h-3 w-3" aria-hidden="true" />
                  Approved by FixMate
                </span>
                {service.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    <FaLocationDot className="h-3 w-3" aria-hidden="true" />
                    {service.location}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {service.title}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                {service.description}
              </p>

              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Starting price
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-slate-900">
                    {formatCurrency(service.price)}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Experience
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-slate-900">
                    {service.experience || "Not specified"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Views
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
                    <FaEye className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {service.views ?? 0}
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Bookings
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
                    <FaCalendarCheck
                      className="h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    {service.bookingCount ?? 0}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                <p className="flex items-start gap-2 text-sm leading-relaxed text-brand-800">
                  <FaShieldHalved
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  This service is publicly listed because a FixMate admin
                  reviewed and approved the technician submission.
                </p>
              </div>
            </div>
          </article>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/5">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Starting from
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {formatCurrency(service.price)}
              </p>

              <div className="mt-5">
                <BookNowButton service={service} />
              </div>

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <p className="flex items-center gap-2">
                  <FaCircleCheck
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  Booking request sent to the technician
                </p>
                <p className="flex items-center gap-2">
                  <FaCircleCheck
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  Technician confirms date and time
                </p>
                <p className="flex items-center gap-2">
                  <FaCircleCheck
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  Track progress in your dashboard
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/5">
              <div className="flex items-center gap-3">
                <UserAvatar
                  user={{
                    name: service.technicianName,
                    image: service.technicianImage,
                  }}
                  className="ring-slate-100"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {service.technicianName}
                  </p>
                  <p className="text-xs text-slate-500">Service technician</p>
                </div>
              </div>

              <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Category</dt>
                  <dd className="font-medium text-slate-800">
                    {service.category || "Not specified"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Location</dt>
                  <dd className="font-medium text-slate-800">
                    {service.location || "Not specified"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Approved</dt>
                  <dd className="font-medium text-slate-800">
                    {service.reviewedAt
                      ? formatDate(service.reviewedAt)
                      : "—"}
                  </dd>
                </div>
              </dl>

              <Link
                href="/services"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
              >
                <FaScrewdriverWrench className="h-3 w-3" aria-hidden="true" />
                Browse more services
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
