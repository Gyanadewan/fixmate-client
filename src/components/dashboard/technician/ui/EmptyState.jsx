import { FaInbox } from "react-icons/fa6";

export default function EmptyState({
  icon: Icon = FaInbox,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center ${className}`}
    >
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-slate-400 ring-1 ring-slate-200">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>

      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>

      {description && (
        <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
