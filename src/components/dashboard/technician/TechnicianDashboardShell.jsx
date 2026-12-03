"use client";

import { useState } from "react";

import { TechnicianDataProvider } from "./TechnicianDataProvider";
import TechnicianNavbar from "./TechnicianNavbar";
import TechnicianSidebar from "./TechnicianSidebar";

export default function TechnicianDashboardShell({ user, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <TechnicianDataProvider user={user}>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <TechnicianSidebar
          user={user}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex min-h-screen flex-col lg:pl-72">
          <TechnicianNavbar
            user={user}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>

          <footer className="border-t border-slate-200/70 px-4 py-4 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center text-[11px] text-slate-400 sm:flex-row sm:text-left">
              <p>
                © {new Date().getFullYear()} FixMate Technician Console. All
                rights reserved.
              </p>
              <p>Service and booking data shown here is preview data.</p>
            </div>
          </footer>
        </div>
      </div>
    </TechnicianDataProvider>
  );
}
