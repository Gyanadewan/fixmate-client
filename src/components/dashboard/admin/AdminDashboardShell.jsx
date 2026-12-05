"use client";

import { useState } from "react";

import { AdminDataProvider } from "./AdminDataProvider";
import AdminNavbar from "./AdminNavbar";
import AdminSidebar from "./AdminSidebar";

export default function AdminDashboardShell({ user, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AdminDataProvider user={user}>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <AdminSidebar
          user={user}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex min-h-screen flex-col lg:pl-72">
          <AdminNavbar
            user={user}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>

          <footer className="border-t border-slate-200/70 px-4 py-4 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} FixMate Admin. All rights reserved.</p>
              <p>Platform data is loaded directly from MongoDB.</p>
            </div>
          </footer>
        </div>
      </div>
    </AdminDataProvider>
  );
}
