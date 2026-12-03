
"use client";

import CustomerNavbar from "@/components/dashboard/customar/CustomerNavbar";
import CustomerSidebar from "@/components/dashboard/customar/CustomerSidebar";
import { useState } from "react";
// import CustomerSidebar from "@/components/dashboard/customer/CustomerSidebar";


export default function CustomerDashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">

        {/* Desktop Sidebar */}
        <div className="hidden w-64 shrink-0 border-r border-gray-100 lg:block">
          <div className="sticky top-0 h-screen">
            <CustomerSidebar />
          </div>
        </div>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setSidebarOpen(false)}
            />

            <div className="relative h-full w-72 max-w-[85%] shadow-xl">
              <CustomerSidebar
                onNavigate={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <CustomerNavbar
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>

      </div>
    </div>
  );
}
