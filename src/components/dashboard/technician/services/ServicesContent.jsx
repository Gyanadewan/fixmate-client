"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FaCircleCheck,
  FaCirclePlus,
  FaCircleXmark,
  FaClock,
  FaEye,
  FaGlobe,
  FaLock,
  FaMagnifyingGlass,
  FaPenToSquare,
  FaScrewdriverWrench,
  FaTrashCan,
} from "react-icons/fa6";

import { formatCurrency, formatDate } from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import ConfirmDialog from "../ui/ConfirmDialog";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import ServiceImage from "../ui/ServiceImage";
import StatusBadge from "../ui/StatusBadge";
import ServiceDetailsModal from "./ServiceDetailsModal";

const FILTERS = [
  { value: "all", label: "All services" },
  { value: "approved", label: "Approved", icon: FaCircleCheck },
  { value: "pending", label: "Pending", icon: FaClock },
  { value: "rejected", label: "Rejected", icon: FaCircleXmark },
];

const iconButtonClass =
  "grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1";

export default function ServicesContent() {
  const { services, stats, deleteService } = useTechnicianData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [viewingService, setViewingService] = useState(null);
  const [deletingService, setDeletingService] = useState(null);

  const sortedServices = useMemo(
    () =>
      [...services].sort((first, second) =>
        String(second.submittedAt || "").localeCompare(
          String(first.submittedAt || "")
        )
      ),
    [services]
  );

  const filteredServices = useMemo(() => {
    const term = query.trim().toLowerCase();

    return sortedServices.filter((service) => {
      if (filter !== "all" && service.status !== filter) return false;

      if (!term) return true;

      return [service.title, service.category, service.location]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [filter, query, sortedServices]);

  const counts = {
    all: stats.totalServices,
    approved: stats.approvedServices,
    pending: stats.pendingServices,
    rejected: stats.rejectedServices,
  };

  const handleConfirmDelete = () => {
    if (!deletingService) return;

    deleteService(deletingService.id);

    if (viewingService?.id === deletingService.id) {
      setViewingService(null);
    }

    setDeletingService(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Service management"
        title="My Services"
        description="Manage every service you offer. Approved services are public; pending and rejected services stay private."
        actions={
          <Link
            href="/dashboard/technician/services/new"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-4 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            <FaCirclePlus className="h-4 w-4" aria-hidden="true" />
            Add new service
          </Link>
        }
      />

      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed text-brand-900">
          <FaGlobe
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
            aria-hidden="true"
          />
          <span>
            <span className="font-semibold">
              Only approved services are visible to customers.
            </span>{" "}
            New submissions and edits are reviewed by an admin before going
            live.
          </span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Approved",
            value: stats.approvedServices,
            icon: FaCircleCheck,
            tile: "bg-emerald-50 text-emerald-600",
            note: "Public",
          },
          {
            label: "Pending",
            value: stats.pendingServices,
            icon: FaClock,
            tile: "bg-amber-50 text-amber-600",
            note: "In review",
          },
          {
            label: "Rejected",
            value: stats.rejectedServices,
            icon: FaCircleXmark,
            tile: "bg-rose-50 text-rose-600",
            note: "Needs changes",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${item.tile}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>
                <p className="text-xl font-bold tracking-tight text-slate-900">
                  {item.value}
                  <span className="ml-1.5 text-xs font-medium text-slate-400">
                    {item.note}
                  </span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {FILTERS.map((item) => {
              const Icon = item.icon;
              const active = filter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
                    active
                      ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200 ring-inset"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                  {item.label}
                  <span
                    className={`ml-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] ${
                      active
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {counts[item.value]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <FaMagnifyingGlass
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search services…"
              aria-label="Search your services"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
            />
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={services.length === 0 ? FaScrewdriverWrench : FaMagnifyingGlass}
              title={
                services.length === 0
                  ? "No services yet"
                  : "No services match your filters"
              }
              description={
                services.length === 0
                  ? "Add your first service and submit it for admin approval."
                  : "Try a different search term or status filter."
              }
              action={
                services.length === 0 ? (
                  <Link
                    href="/dashboard/technician/services/new"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <FaCirclePlus className="h-4 w-4" aria-hidden="true" />
                    Add new service
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter("all");
                      setQuery("");
                    }}
                    className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Clear filters
                  </button>
                )
              }
            />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    <th scope="col" className="px-5 py-3">
                      Service
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Price
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Visibility
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Submitted
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredServices.map((service) => (
                    <tr
                      key={service.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <ServiceImage
                            src={service.image}
                            alt={service.title}
                            className="h-12 w-14 shrink-0 rounded-xl"
                            iconClassName="h-4 w-4"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[16rem] truncate font-semibold text-slate-900">
                              {service.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {service.category}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {formatCurrency(service.price)}
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={service.status} kind="service" />
                        {service.status === "rejected" && (
                          <p className="mt-1 max-w-[10rem] truncate text-[11px] text-rose-600">
                            Changes requested
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        {service.status === "approved" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <FaGlobe className="h-3 w-3" aria-hidden="true" />
                            Public
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <FaLock className="h-3 w-3" aria-hidden="true" />
                            Private
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(service.submittedAt)}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingService(service)}
                            aria-label={`View ${service.title}`}
                            className={iconButtonClass}
                          >
                            <FaEye className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <Link
                            href={`/dashboard/technician/services/${service.id}/edit`}
                            aria-label={`Edit ${service.title}`}
                            className={iconButtonClass}
                          >
                            <FaPenToSquare
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeletingService(service)}
                            aria-label={`Delete ${service.title}`}
                            className={`${iconButtonClass} hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600`}
                          >
                            <FaTrashCan
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filteredServices.map((service) => (
                <li key={service.id} className="p-4">
                  <div className="flex gap-3">
                    <ServiceImage
                      src={service.image}
                      alt={service.title}
                      className="h-16 w-16 shrink-0 rounded-xl"
                      iconClassName="h-5 w-5"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={service.status} kind="service" />
                        {service.status === "approved" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                            <FaGlobe className="h-3 w-3" aria-hidden="true" />
                            Public
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                            <FaLock className="h-3 w-3" aria-hidden="true" />
                            Private
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-sm font-semibold text-slate-900">
                        {service.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {service.category} · {service.location}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatCurrency(service.price)}
                      </p>
                    </div>
                  </div>

                  {service.status === "rejected" && (
                    <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-2 text-[11px] leading-relaxed text-rose-700">
                      Admin requested changes. Open the service to see the
                      feedback.
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingService(service)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <FaEye className="h-3 w-3" aria-hidden="true" />
                      View
                    </button>
                    <Link
                      href={`/dashboard/technician/services/${service.id}/edit`}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <FaPenToSquare
                        className="h-3 w-3"
                        aria-hidden="true"
                      />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeletingService(service)}
                      aria-label={`Delete ${service.title}`}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <FaTrashCan
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <ServiceDetailsModal
        service={viewingService}
        open={Boolean(viewingService)}
        onClose={() => setViewingService(null)}
        onDelete={(service) => {
          setViewingService(null);
          setDeletingService(service);
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingService)}
        onClose={() => setDeletingService(null)}
        onConfirm={handleConfirmDelete}
        title="Delete this service?"
        description={
          deletingService
            ? `“${deletingService.title}” will be removed from your catalogue. Existing bookings will keep their history, but this action cannot be undone.`
            : ""
        }
        confirmLabel="Delete service"
      />
    </div>
  );
}
