"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FaChevronDown,
  FaGaugeHigh,
  FaRightFromBracket,
  FaUserPen,
} from "react-icons/fa6";
import { getRoleMeta } from "./roles";

function getInitials(name) {
  const initials = (name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return initials || "U";
}

/** Reusable avatar with an initials fallback when no image is available. */
export function UserAvatar({ user, size = "md", className = "" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const sizes =
    size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  if (user?.image && !imageFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar URLs are user-provided and may be remote
      <img
        src={user.image}
        alt=""
        aria-hidden="true"
        onError={() => setImageFailed(true)}
        className={`${sizes} shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizes} grid shrink-0 place-items-center rounded-full bg-linear-to-br from-brand-500 to-brand-700 font-semibold text-white ring-2 ring-white ${className}`}
    >
      {getInitials(user?.name)}
    </span>
  );
}

/** Small role pill (Customer / Technician / Admin). */
export function RoleBadge({ role, className = "" }) {
  const meta = getRoleMeta(role);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${meta.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

/**
 * Avatar dropdown for signed-in users.
 *
 * `user` shape: { name, email, image, role }
 * `onSignOut` is an optional callback — wire it to Better Auth when available.
 */
export default function UserMenu({ user, onSignOut }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const roleMeta = getRoleMeta(user?.role);

  // Close on outside click and Escape.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const itemClass =
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset";

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-transparent p-1 pr-2 transition-colors hover:border-slate-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
      >
        <UserAvatar user={user} size="sm" />
        <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 lg:block">
          {user.name}
        </span>
        <FaChevronDown
          className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        role="menu"
        aria-label="Account menu"
        className={`absolute right-0 z-50 mt-2 w-72 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 transition-all duration-200 ease-out ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <div className="mb-1 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.name}
            </p>
            {user.email && (
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            )}
            <RoleBadge role={user.role} className="mt-1.5" />
          </div>
        </div>

        <Link
          href={roleMeta.dashboard}
          role="menuitem"
          onClick={() => setOpen(false)}
          className={itemClass}
        >
          <FaGaugeHigh className="h-4 w-4 text-slate-400" aria-hidden="true" />
          Dashboard
        </Link>
        <Link
          href="/dashboard/customer/profile"
          role="menuitem"
          onClick={() => setOpen(false)}
          className={itemClass}
        >
          <FaUserPen className="h-4 w-4 text-slate-400" aria-hidden="true" />
          Update Profile
        </Link>

        <div className="my-1 h-px bg-slate-100" role="none" />

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            onSignOut?.();
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-inset"
        >
          <FaRightFromBracket className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
