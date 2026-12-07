"use client";

import { useMemo, useState } from "react";
import { FaMagnifyingGlass, FaScrewdriverWrench } from "react-icons/fa6";

import EmptyState from "@/components/dashboard/technician/ui/EmptyState";

import ServiceCard from "./ServiceCard";

export default function ServicesBrowser({ services, initialSearch = "" }) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        services.map((service) => service.category).filter(Boolean)
      ),
    ],
    [services]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return services.filter((service) => {
      if (category !== "All" && service.category !== category) return false;
      if (!term) return true;

      return [
        service.title,
        service.description,
        service.category,
        service.location,
        service.technicianName,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [category, search, services]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <FaMagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services, categories, or technicians"
              aria-label="Search services"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
            className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10 sm:w-56"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All categories" : item}
              </option>
            ))}
          </select>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Showing <strong className="text-slate-700">{filtered.length}</strong>{" "}
          approved service{filtered.length === 1 ? "" : "s"}
          {category !== "All" ? ` in ${category}` : ""}.
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={services.length === 0 ? FaScrewdriverWrench : FaMagnifyingGlass}
          title={services.length === 0 ? "No approved services yet" : "No services match your search"}
          description={
            services.length === 0
              ? "Technician services appear here after an admin approves them."
              : "Try another search term or category."
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
