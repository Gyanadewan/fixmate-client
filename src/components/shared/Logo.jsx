import Link from "next/link";
import { FaWrench } from "react-icons/fa6";

/**
 * FixMate brand mark. Reuse this anywhere the logo is needed so the
 * branding stays consistent across the site.
 */
export default function Logo({ href = "/", className = "", compact = false }) {
  return (
    <Link
      href={href}
      aria-label="FixMate — home"
      className={`group inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${className}`}
    >
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-700/30 transition-transform duration-200 ease-out group-hover:-rotate-6 group-hover:scale-105">
        <FaWrench className="h-4 w-4" aria-hidden="true" />
        <span
          className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent-400 ring-2 ring-white"
          aria-hidden="true"
        />
      </span>
      {!compact && (
        <span className="text-xl font-bold tracking-tight text-slate-900">
          Fix<span className="text-brand-600">Mate</span>
        </span>
      )}
    </Link>
  );
}
