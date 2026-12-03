"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCircleCheck,
  FaCircleInfo,
  FaFloppyDisk,
  FaGlobe,
  FaLock,
  FaPenToSquare,
  FaScrewdriverWrench,
} from "react-icons/fa6";

import {
  formatCurrency,
  formatDate,
} from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import SectionCard from "../ui/SectionCard";
import ServiceImage from "../ui/ServiceImage";
import StatusBadge from "../ui/StatusBadge";
import ServiceForm from "./ServiceForm";

function LoadingState() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-24 rounded-2xl bg-slate-200/70" />
      <div className="h-72 rounded-2xl bg-slate-200/60" />
      <div className="h-56 rounded-2xl bg-slate-200/60" />
    </div>
  );
}

export default function EditServiceContent() {
  const params = useParams();
  const { hydrated, services, updateService } = useTechnicianData();
  const [savedService, setSavedService] = useState(null);

  const service = services.find((item) => item.id === params?.id);

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Service management"
          title="Edit Service"
          description="Loading your service details…"
        />
        <LoadingState />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Service management"
          title="Service not found"
          description="This service may have been deleted or does not belong to your account."
        />

        <EmptyState
          icon={FaScrewdriverWrench}
          title="We couldn't find that service"
          description="Return to My Services to see the services currently in your catalogue."
          action={
            <Link
              href="/dashboard/technician/services"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <FaArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to my services
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = (values) => {
    updateService(service.id, values);
    setSavedService({
      ...service,
      ...values,
      status: "pending",
      reviewedAt: "",
      rejectionReason: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Service management"
        title="Edit Service"
        description="Update your service details. Edited services are reviewed again before they appear publicly."
        actions={
          <Link
            href="/dashboard/technician/services"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <FaArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            My services
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          {savedService ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm shadow-emerald-900/5 sm:p-8">
              <div className="flex flex-col items-center text-center">
                <span className="grid h-16 w-16 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <FaCircleCheck className="h-8 w-8" aria-hidden="true" />
                </span>

                <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
                  Changes submitted for review
                </h2>

                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                  Your updated service is pending admin approval. It is private
                  until the changes are approved.
                </p>
              </div>

              <div className="mx-auto mt-6 flex max-w-xl items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <ServiceImage
                  src={savedService.image}
                  alt={savedService.title}
                  className="h-16 w-20 shrink-0 rounded-xl"
                  iconClassName="h-5 w-5"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status="pending" kind="service" />
                    <span className="text-[11px] font-medium text-slate-500">
                      {savedService.category}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                    {savedService.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {savedService.location} ·{" "}
                    {formatCurrency(savedService.price)}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                <Link
                  href="/dashboard/technician/services"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  Back to my services
                  <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => setSavedService(null)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  <FaPenToSquare
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  Continue editing
                </button>
              </div>
            </div>
          ) : (
            <>
              {service.status === "rejected" && service.rejectionReason && (
                <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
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

              <ServiceForm
                mode="edit"
                initialValues={{
                  title: service.title,
                  category: service.category,
                  description: service.description,
                  price: service.price,
                  image: service.image,
                  location: service.location,
                  experience: service.experience,
                }}
                onSubmit={handleSubmit}
              />
            </>
          )}
        </div>

        <aside className="space-y-5">
          <SectionCard
            title="Current listing"
            description="How this service appears right now."
            icon={FaScrewdriverWrench}
          >
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <ServiceImage
                src={service.image}
                alt={service.title}
                className="h-32 w-full"
                iconClassName="h-6 w-6"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={service.status} kind="service" />
              {service.status === "approved" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <FaGlobe className="h-3 w-3" aria-hidden="true" />
                  Public
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  <FaLock className="h-3 w-3" aria-hidden="true" />
                  Private
                </span>
              )}
            </div>

            <p className="mt-2.5 text-sm font-semibold text-slate-900">
              {service.title}
            </p>
            <p className="text-xs text-slate-500">{service.category}</p>

            <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Price</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(service.price)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Submitted</dt>
                <dd className="font-medium text-slate-800">
                  {formatDate(service.submittedAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Views</dt>
                <dd className="font-medium text-slate-800">
                  {service.views ?? 0}
                </dd>
              </div>
            </dl>

            {service.status === "approved" && (
              <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800 ring-1 ring-amber-100 ring-inset">
                Saving changes will set this service back to pending and hide it
                from customers until it is re-approved.
              </div>
            )}
          </SectionCard>

          <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-brand-800">
              <FaFloppyDisk
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                aria-hidden="true"
              />
              Your edits are saved as a draft submission for admin review. The
              current approved version is replaced once approved.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
