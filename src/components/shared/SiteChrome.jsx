"use client";

import { usePathname } from "next/navigation";

import Footer from "./Footer";
import Navbar from "./Navbar";

/**
 * The public marketing chrome (navbar + footer) is hidden inside authenticated
 * dashboards, which render their own navigation shell.
 */
export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  if (isDashboard) {
    return <div className="flex flex-1 flex-col">{children}</div>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
    </>
  );
}
