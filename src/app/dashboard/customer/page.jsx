
import DashboardCard from "@/components/dashboard/customar/CustomerDashboardCard";
import Link from "next/link";
import {
  FiArrowRight,
  FiSearch,
  FiCalendar,
  FiMapPin,
} from "react-icons/fi";


const bookings = [
  {
    id: "FM-1024",
    service: "AC Repair",
    technician: "Rahim Ahmed",
    date: "Dec 03, 2026",
    price: "৳1200",
    status: "Pending",
  },
  {
    id: "FM-1023",
    service: "Plumbing Service",
    technician: "Karim Hasan",
    date: "Dec 01, 2026",
    price: "৳800",
    status: "Completed",
  },
  {
    id: "FM-1022",
    service: "Electrical Repair",
    technician: "Sakib Islam",
    date: "Nov 28, 2026",
    price: "৳1500",
    status: "Cancelled",
  },
];

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function CustomerDashboard() {
  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white sm:p-8">
        <div className="relative z-10 max-w-xl">
          <p className="text-sm text-indigo-100">
            Welcome to FixMate
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Hello, Customer! 👋
          </h1>

          <p className="mt-3 text-sm leading-6 text-indigo-100">
            Find trusted technicians and manage all your
            home service bookings from one place.
          </p>

          <Link
            href="/dashboard/customer/browse-services"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            Browse Services
            <FiArrowRight />
          </Link>
        </div>

        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-white/10" />
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-800">
            Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Your booking activities at a glance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardCard
            title="Total Bookings"
            value="12"
            icon="calendar"
            color="indigo"
          />

          <DashboardCard
            title="Pending Bookings"
            value="03"
            icon="clock"
            color="amber"
          />

          <DashboardCard
            title="Completed"
            value="08"
            icon="check"
            color="green"
          />

          <DashboardCard
            title="Cancelled"
            value="01"
            icon="cancel"
            color="red"
          />
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/customer/browse-services"
            className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <FiSearch size={23} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">
                  Find a Service
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Explore available technicians
                </p>
              </div>
            </div>
            <FiArrowRight className="text-gray-400" />
          </Link>

          <Link
            href="/dashboard/customer/my-bookings"
            className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                <FiCalendar size={23} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">
                  My Bookings
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Track your service bookings
                </p>
              </div>
            </div>
            <FiArrowRight className="text-gray-400" />
          </Link>
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Recent Bookings
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Your latest service activities
            </p>
          </div>

          <Link
            href="/dashboard/customer/my-bookings"
            className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View All <FiArrowRight />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Technician</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">
                      {booking.service}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      #{booking.id}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {booking.technician}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {booking.date}
                  </td>

                  <td className="px-5 py-4 font-semibold text-gray-800">
                    {booking.price}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}
