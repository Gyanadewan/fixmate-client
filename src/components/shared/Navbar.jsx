"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaBars,
  FaGaugeHigh,
  FaRightFromBracket,
  FaUserPen,
  FaXmark,
} from "react-icons/fa6";
import Logo from "./Logo";
import UserMenu, { RoleBadge, UserAvatar } from "./UserMenu";
import { getRoleMeta } from "./roles";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/community", label: "Community" },
  { href: "/contact", label: "Contact" },
];

function isActiveRoute(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Site-wide sticky navbar.
 *
 * Logged-out UI is the default because authentication is not wired up yet.
 * Once Better Auth is configured, pass the session user:
 *
 *   <Navbar user={{ name, email, image, role }} onSignOut={signOut} />
 *
 * `role` must be one of "customer" | "technician" | "admin".
 */
export default function Navbar({ user = null, onSignOut }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const roleMeta = getRoleMeta(user?.role);

  const desktopLinkClass = (active) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
      active
        ? "bg-brand-50 font-semibold text-brand-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  const mobileLinkClass = (active) =>
    `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset ${
      active
        ? "bg-brand-50 font-semibold text-brand-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 shadow-sm shadow-slate-900/5 backdrop-blur-md supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active = isActiveRoute(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={desktopLinkClass(active)}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <UserMenu user={user} onSignOut={onSignOut} />
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-sm shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:hidden"
        >
          <FaBars
            className={`absolute h-5 w-5 transition-all duration-200 ${
              mobileOpen ? "rotate-90 opacity-0" : "rotate-0 opacity-100"
            }`}
            aria-hidden="true"
          />
          <FaXmark
            className={`absolute h-5 w-5 transition-all duration-200 ${
              mobileOpen ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        id="mobile-menu"
        inert={!mobileOpen}
        aria-hidden={!mobileOpen}
        className={`grid overflow-hidden transition-all duration-300 ease-out md:hidden ${
          mobileOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-100 px-4 pt-3 pb-4 sm:px-6">
            <nav aria-label="Mobile" className="space-y-1">
              {NAV_LINKS.map((link) => {
                const active = isActiveRoute(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass(active)}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 border-t border-slate-100 pt-3">
              {user ? (
                <div className="rounded-2xl bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={user} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <RoleBadge role={user.role} className="mt-1" />
                    </div>
                  </div>

                  <div className="mt-3 space-y-1">
                    <Link
                      href={roleMeta.dashboard}
                      onClick={() => setMobileOpen(false)}
                      className={mobileLinkClass(false)}
                    >
                      <FaGaugeHigh
                        className="h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMobileOpen(false)}
                      className={mobileLinkClass(false)}
                    >
                      <FaUserPen
                        className="h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      Update Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onSignOut?.();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-inset"
                    >
                      <FaRightFromBracket
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98]"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
