"use client";

import { usePathname, useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import Footer from "./Footer";
import Navbar from "./Navbar";

/**
 * The public marketing chrome (navbar + footer) is hidden inside authenticated
 * dashboards, which render their own navigation shell.
 */
export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;
  const isDashboard = pathname?.startsWith("/dashboard");

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
  }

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

      <Navbar user={user} onSignOut={handleSignOut} />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
    </>
  );
}
