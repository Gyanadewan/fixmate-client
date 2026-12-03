
import {
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";

const icons = {
  calendar: FiCalendar,
  clock: FiClock,
  check: FiCheckCircle,
  cancel: FiXCircle,
};

export default function DashboardCard({
  title,
  value,
  icon,
  color,
}) {
  const Icon = icons[icon];

  const colors = {
    indigo: "bg-indigo-100 text-indigo-600",
    amber: "bg-amber-100 text-amber-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-800">
            {value}
          </h2>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {Icon && <Icon size={25} />}
        </div>
      </div>
    </div>
  );
}
