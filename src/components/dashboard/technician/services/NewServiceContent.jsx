"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCircleCheck,
  FaCircleInfo,
  FaClock,
  FaGlobe,
  FaListCheck,
  FaShieldHalved,
} from "react-icons/fa6";

import { formatCurrency } from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import PageHeader from "../ui/PageHeader";
import ServiceImage from "../ui/ServiceImage";
import StatusBadge from "../ui/StatusBadge";
import ServiceForm from "./ServiceForm";

const NEXT_STEPS = [
  {
    title: "Admin review",
    description: "An admin checks your details, price, and photo.",
  },
  {
    title: "Approval",
    description: "You will be notified once the service is approved.",
  },
  {
    title: "Go live",
    description: "Approved services become visible to customers.",
  },
];

const TIPS = [
  "Use a clear, descriptive title.",
  "Explain exactly what is included.",
  "Upload a bright, relevant photo.",
  "Set an accurate price and location.",
];

export default function NewServiceContent() {
  const { addService } = useTechnicianData();
  const [createdService, setCreatedService] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = (values) => {
    const service = addService(values);
    setCreatedService(service);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Service management"
        title="Add New Service"
        description="Create a service listing for customers. Every submission is reviewed by an admin before it goes live."
        actions={
          <Link
            href="/dashboard/technician/services"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Back to my services
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          {createdService ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm shadow-emerald-900/5 sm:p-8">
              <div className="flex flex-col items-center text-center">
                <span className="grid h-16 w-16 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <FaCircleCheck className="h-8 w-8" aria-hidden="true" />
                </span>

                <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
                  Service submitted for review
                </h2>

                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                  Your service is now pending admin approval. It will stay
                  private until it is approved.
                </p>
              </div>

              <div className="mx-auto mt-6 flex max-w-xl items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <ServiceImage
                  src={createdService.image}
                  alt={createdService.title}
                  className="h-16 w-20 shrink-0 rounded-xl"
                  iconClassName="h-5 w-5"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status="pending" kind="service" />
                    <span className="text-[11px] font-medium text-slate-500">
                      {createdService.category}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                    {createdService.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {createdService.location} ·{" "}
                    {formatCurrency(createdService.price)}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                <Link
                  href="/dashboard/technician/services"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  View my services
                  <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setCreatedService(null);
                    setFormKey((value) => value + 1);
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  Add another service
                </button>
              </div>
            </div>
          ) : (
            <ServiceForm key={formKey} mode="create" onSubmit={handleSubmit} />
          )}
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <FaListCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                What happens next?
              </h2>
            </div>

            <ol className="mt-4 space-y-4">
              {NEXT_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-amber-600 ring-1 ring-amber-200">
                <FaClock className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-amber-900">
                  Approval usually takes 1–2 days
                </h2>
                <p className="text-xs text-amber-700">
                  Pending services are not public.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <FaShieldHalved className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                Tips for faster approval
              </h2>
            </div>

            <ul className="mt-3.5 space-y-2.5">
              {TIPS.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                >
                  <FaCircleCheck
                    className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500"
                    aria-hidden="true"
                  />
                  {tip}
                </li>
              ))}
            </ul>
          </section>

          <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-brand-800">
              <FaGlobe
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                aria-hidden="true"
              />
              Only admin-approved services appear in the public marketplace.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
              <FaCircleInfo
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              This dashboard uses temporary preview data. Uploaded images are
              stored in your browser until the service API is connected.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
