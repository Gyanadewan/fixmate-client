
"use client";

import { useState } from "react";
import Link from "next/link";
import { FiSearch, FiMapPin, FiArrowRight } from "react-icons/fi";

const services = [
  {
    id: 1,
    title: "AC Repair",
    category: "Electrical",
    technician: "Rahim Ahmed",
    price: "৳1200",
    location: "Chattogram",
  },
  {
    id: 2,
    title: "Plumbing Service",
    category: "Plumbing",
    technician: "Karim Hasan",
    price: "৳800",
    location: "Chattogram",
  },
  {
    id: 3,
    title: "Home Cleaning",
    category: "Cleaning",
    technician: "Sakib Islam",
    price: "৳1500",
    location: "Chattogram",
  },
  {
    id: 4,
    title: "Electrical Repair",
    category: "Electrical",
    technician: "Hasan Mahmud",
    price: "৳1000",
    location: "Chattogram",
  },
];

export default function BrowseServicesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.title.toLowerCase().includes(search.toLowerCase()) ||
      service.technician.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Browse Services
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Find the right technician for your needs.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services or technicians..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
        >
          <option value="All">All Categories</option>
          <option value="Electrical">Electrical</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Cleaning">Cleaning</option>
        </select>
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                {service.category}
              </span>
              <span className="text-lg font-bold text-indigo-600">
                {service.price}
              </span>
            </div>

            <h2 className="text-lg font-bold text-gray-800">
              {service.title}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Technician: {service.technician}
            </p>

            <p className="mt-3 flex items-center gap-2 text-xs text-gray-400">
              <FiMapPin />
              {service.location}
            </p>

            <Link
              href="/services"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              View Service <FiArrowRight />
            </Link>
          </div>
        ))}
      </div>

      {filteredServices.length === 0 && (
        <div className="rounded-2xl bg-white p-10 text-center">
          <p className="font-semibold text-gray-700">
            No services found!
          </p>
          <p className="mt-2 text-sm text-gray-400">
            Try another search or category.
          </p>
        </div>
      )}
    </div>
  );
}
