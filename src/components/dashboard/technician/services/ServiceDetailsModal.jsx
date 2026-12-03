"use client";

import Link from "next/link";
import {
  FaCalendarCheck,
  FaCircleInfo,
  FaEye,
  FaGlobe,
  FaLocationDot,
  FaLock,
  FaPenToSquare,
  FaTrashCan,
} from "react-icons/fa6";

import {
  formatCurrency,
  formatDate,
} from "@/lib/technician/utils";

import Modal from "../ui/Modal";
import ServiceImage from "../ui/ServiceImage";
import StatusBadge from "../ui/StatusBadge";

export default function ServiceDetailsModal({
  service,
  open,
  onClose,
  onDelete,
}) {
  if (!service) return null;

  const isApproved = service.status === "approved";
  const isRejected = service.status === "rejected";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Service details"
      description="Review how this service appears and manage its availability."
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={() => onDelete?.(service)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
          >
            <FaTrashCan className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </button>

          <Link
            href={`/dashboard/technician/services/${service.id}/edit`}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <FaPenToSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Edit service
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <ServiceImage
            src={service.image}
            alt={service.title}
            className="h-48 w-full sm:h-56"
            iconClassName="h-9 w-9"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={service.status} kind="service" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              {isApproved ? (
                <FaGlobe className="h-3 w-3" aria-hidden="true" />
              ) : (
                <FaLock className="h-3 w-3" aria-hidden="true" />
              )}
              {isApproved ? "Public" : "Private"}
            </span>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
              {service.category}
            </span>
          </div>

          <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
            {service.title}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {service.description}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Price
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {formatCurrency(service.price)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Views
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-slate-900">
              <FaEye className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {service.views ?? 0}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Bookings
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-slate-900">
              <FaCalendarCheck
                className="h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              {service.bookingCount ?? 0}
            </p>
          </div>
        </div>

        <dl className="grid gap-x-6 gap-y-3 rounded-2xl border border-slate-200 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-400">Location</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-slate-800">
              <FaLocationDot
                className="h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              {service.location}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-400">Experience</dt>
            <dd className="mt-0.5 font-medium text-slate-800">
              {service.experience || "Not specified"}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-400">Submitted</dt>
            <dd className="mt-0.5 font-medium text-slate-800">
              {formatDate(service.submittedAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-400">Review date</dt>
            <dd className="mt-0.5 font-medium text-slate-800">
              {service.reviewedAt ? formatDate(service.reviewedAt) : "—"}
            </dd>
          </div>
        </dl>

        {isRejected && service.rejectionReason && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
            <div className="flex items-start gap-2.5">
              <FaCircleInfo
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-rose-900">
                  Admin feedback
                </p>
                <p className="mt-1 text-sm leading-relaxed text-rose-800">
                  {service.rejectionReason}
                </p>
              </div>
            </div>
          </div>
        )}

        {isApproved && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-emerald-800">
              <FaGlobe
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              This service is approved and visible to customers in the public
              marketplace.
            </p>
          </div>
        )}

        {service.status === "pending" && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-amber-800">
              <FaLock
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              This service stays private until an admin approves it.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
