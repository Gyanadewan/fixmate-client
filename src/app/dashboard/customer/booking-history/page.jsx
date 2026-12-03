
import { FiCheckCircle, FiXCircle } from "react-icons/fi";

const history = [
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

export default function BookingHistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Booking History
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          View your completed and cancelled bookings.
        </p>
      </div>

      <div className="space-y-4">
        {history.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <div className={`rounded-xl p-3 ${
                item.status === "Completed"
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}>
                {item.status === "Completed" ? (
                  <FiCheckCircle size={23} />
                ) : (
                  <FiXCircle size={23} />
                )}
              </div>

              <div>
                <h2 className="font-bold text-gray-800">
                  {item.service}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Technician: {item.technician}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  #{item.id} · {item.date}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <p className="font-bold text-gray-800">{item.price}</p>
              <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                item.status === "Completed"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}>
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
