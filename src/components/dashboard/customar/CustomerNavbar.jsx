
"use client";

import { authClient } from "@/lib/auth-client";
import { FiMenu, FiBell } from "react-icons/fi";
import UserMenu from "@/components/shared/UserMenu";

export default function CustomerNavbar({ onMenuClick }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  async function handleSignOut() {
    await authClient.signOut();
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <FiMenu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-gray-800">
            Customer Dashboard
          </h2>
          <p className="hidden text-xs text-gray-400 sm:block">
            Manage your services and bookings
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          className="relative rounded-full bg-gray-50 p-3 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
          aria-label="Notifications"
        >
          <FiBell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {!isPending && user && (
          <UserMenu
            user={user}
            onSignOut={handleSignOut}
          />
        )}
      </div>
    </header>
  );
}
