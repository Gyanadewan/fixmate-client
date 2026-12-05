"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  FaCheck,
  FaCircleInfo,
  FaCircleXmark,
  FaEye,
  FaLocationDot,
  FaMagnifyingGlass,
  FaScrewdriverWrench,
  FaSpinner,
} from "react-icons/fa6";

import { formatCurrency, formatDate } from "@/lib/technician/utils";

import { useAdminData } from "../AdminDataProvider";
import AdminErrorNotice from "../AdminErrorNotice";
import EmptyState from "../../technician/ui/EmptyState";
import { FormField, Textarea } from "../../technician/ui/FormControls";
import Modal from "../../technician/ui/Modal";
import PageHeader from "../../technician/ui/PageHeader";
import ServiceImage from "../../technician/ui/ServiceImage";
import StatusBadge from "../../technician/ui/StatusBadge";

const FILTERS = [
  { value: "all", label: "All services" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function AdminServicesContent() {
  const { services, loading, error, updateServiceStatus, refresh } =
    useAdminData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [busyId, setBusyId] = useState("");

  const counts = useMemo(
    () => ({
      all: services.length,
      pending: services.filter((service) => service.status === "pending").length,
      approved: services.filter((service) => service.status === "approved")
        .length,
      rejected: services.filter((service) => service.status === "rejected")
        .length,
    }),
    [services]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return services.filter((service) => {
      if (filter !== "all" && service.status !== filter) return false;
      if (!term) return true;

      return [
        service.title,
        service.category,
        service.location,
        service.technicianName,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [filter, search, services]);

  async function handleApprove(service) {
    setBusyId(service.id);

    try {
      await updateServiceStatus(service.id, "approve");
      toast.success(`"${service.title}" is now approved and public.`);
      setSelected(null);
    } catch (error) {
      toast.error(error.message || "Failed to approve the service.");
    } finally {
      setBusyId("");
    }
  }

  function openReject(service) {
    setSelected(null);
    setRejectTarget(service);
    setReason("");
  }

  async function handleReject(event) {
    event.preventDefault();

    if (!rejectTarget) return;

    if (!reason.trim()) {
      toast.error("Please provide a reason for rejecting this service.");
      return;
    }

    setBusyId(rejectTarget.id);

    try {
      await updateServiceStatus(rejectTarget.id, "reject", reason.trim());
      toast.success(`"${rejectTarget.title}" was rejected.`);
      setRejectTarget(null);
      setReason("");
    } catch (error) {
      toast.error(error.message || "Failed to reject the service.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Service management"
        title="Service approvals"
        description="Review technician submissions and publish only the services that meet FixMate standards."
        actions={
          <button
            type="button"
            onClick={refresh}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            Refresh
          </button>
        }
      />

      <AdminErrorNotice message={error} />

      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5">
        <div className="relative">
          <FaMagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title, category, location, or technician"
            aria-label="Search services"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  active
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-600/25"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20" : "bg-white text-slate-500"
                  }`}
                >
                  {counts[item.value]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaScrewdriverWrench}
          title="No services found"
          description={
            services.length === 0
              ? "No technician has submitted a service yet."
              : "Try a different search or status filter."
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((service) => (
            <article
              key={service.id}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex items-start gap-3">
                <ServiceImage
                  src={service.image}
                  alt={service.title}
                  className="h-16 w-16 shrink-0 rounded-xl"
                  iconClassName="h-5 w-5"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={service.status} kind="service" />
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                      {service.category || "Uncategorized"}
                    </span>
                  </div>

                  <h2 className="mt-2 truncate text-base font-semibold text-slate-900">
                    {service.title}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {service.technicianName}
                    {service.technicianEmail
                      ? ` · ${service.technicianEmail}`
                      : ""}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-slate-900">
                    {formatCurrency(service.price)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatDate(service.submittedAt)}
                  </p>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                {service.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <FaLocationDot className="h-3 w-3" aria-hidden="true" />
                    {service.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <FaEye className="h-3 w-3" aria-hidden="true" />
                  {service.views ?? 0} views
                </span>
                <span>{service.bookingCount ?? 0} bookings</span>
              </div>

              {service.status === "rejected" && service.rejectionReason && (
                <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs leading-relaxed text-rose-700">
                  <FaCircleInfo
                    className="mr-1.5 inline h-3 w-3"
                    aria-hidden="true"
                  />
                  {service.rejectionReason}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelected(service)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <FaEye className="h-3 w-3" aria-hidden="true" />
                  Details
                </button>

                {service.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => handleApprove(service)}
                    disabled={busyId === service.id}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/25 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busyId === service.id ? (
                      <FaSpinner
                        className="h-3 w-3 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <FaCheck className="h-3 w-3" aria-hidden="true" />
                    )}
                    Approve
                  </button>
                )}

                {service.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => openReject(service)}
                    disabled={busyId === service.id}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FaCircleXmark className="h-3 w-3" aria-hidden="true" />
                    Reject
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Service details"
        description="Review the submission before publishing it to the marketplace."
        size="lg"
        footer={
          selected ? (
            <>
              {selected.status !== "rejected" && (
                <button
                  type="button"
                  onClick={() => openReject(selected)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                >
                  <FaCircleXmark className="h-3.5 w-3.5" aria-hidden="true" />
                  Reject
                </button>
              )}

              {selected.status !== "approved" && (
                <button
                  type="button"
                  onClick={() => handleApprove(selected)}
                  disabled={busyId === selected.id}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyId === selected.id ? (
                    <FaSpinner
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <FaCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Approve service
                </button>
              )}
            </>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <ServiceImage
                src={selected.image}
                alt={selected.title}
                className="h-48 w-full sm:h-56"
                iconClassName="h-9 w-9"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selected.status} kind="service" />
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                  {selected.category || "Uncategorized"}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                {selected.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {selected.description}
              </p>
            </div>

            <dl className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-400">Technician</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {selected.technicianName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Price</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {formatCurrency(selected.price)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Location</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {selected.location || "Not specified"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Experience</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {selected.experience || "Not specified"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Submitted</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {formatDate(selected.submittedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Reviewed</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {selected.reviewedAt
                    ? formatDate(selected.reviewedAt)
                    : "Not reviewed"}
                </dd>
              </div>
            </dl>

            {selected.rejectionReason && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                <p className="text-sm font-semibold text-rose-900">
                  Rejection reason
                </p>
                <p className="mt-1 text-sm leading-relaxed text-rose-700">
                  {selected.rejectionReason}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => {
          setRejectTarget(null);
          setReason("");
        }}
        title="Reject service"
        description={
          rejectTarget
            ? `Tell ${rejectTarget.technicianName} why "${rejectTarget.title}" cannot be approved.`
            : undefined
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setRejectTarget(null);
                setReason("");
              }}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="reject-service-form"
              disabled={Boolean(busyId)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-600/25 transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busyId ? (
                <FaSpinner className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FaCircleXmark className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Reject service
            </button>
          </>
        }
      >
        <form id="reject-service-form" onSubmit={handleReject}>
          <FormField
            id="rejection-reason"
            label="Reason for rejection"
            required
            hint={`${reason.length}/500`}
          >
            <Textarea
              id="rejection-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              rows={5}
              placeholder="Explain what needs to change before this service can be approved."
            />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
