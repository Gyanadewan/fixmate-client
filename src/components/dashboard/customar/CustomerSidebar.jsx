
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiGrid,
  FiSearch,
  FiCalendar,
  FiClock,
  FiStar,
  FiUser,
  FiLogOut,
  FiTool,
} from "react-icons/fi";

const menuItems = [
  {
    name: "Dashboard",
    href: "/dashboard/customer",
    icon: FiGrid,
  },
  {
    name: "Browse Services",
    href: "/dashboard/customer/browse-services",
    icon: FiSearch,
  },
  {
    name: "My Bookings",
    href: "/dashboard/customer/my-bookings",
    icon: FiCalendar,
  },
  {
    name: "Booking History",
    href: "/dashboard/customer/booking-history",
    icon: FiClock,
  },
  {
    name: "My Reviews",
    href: "/dashboard/customer/reviews",
    icon: FiStar,
  },
  {
    name: "My Profile",
    href: "/dashboard/customer/profile",
    icon: FiUser,
  },
];

export default function CustomerSidebar({ onNavigate }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-full flex-col bg-white">
      {/* Logo */}
      <div className="border-b border-gray-100 px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <FiTool size={23} />
          </div>

          <span className="text-2xl font-bold text-gray-900">
            Fix<span className="text-indigo-600">Mate</span>
          </span>
        </Link>

        <p className="mt-2 text-xs text-gray-400">
          Customer Dashboard
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard/customer"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-gray-100 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-500"
        >
          <FiLogOut size={19} />
          Back to Website
        </Link>
      </div>
    </aside>
  );
}
