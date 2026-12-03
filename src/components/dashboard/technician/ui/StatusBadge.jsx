import {
  getBookingStatusMeta,
  getServiceStatusMeta,
} from "@/lib/technician/utils";

export default function StatusBadge({ status, kind = "booking", className = "" }) {
  const meta =
    kind === "service"
      ? getServiceStatusMeta(status)
      : getBookingStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${meta.badge} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
