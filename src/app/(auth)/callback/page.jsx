
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getRoleMeta } from "@/components/shared/roles";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const { data, error } = await authClient.getSession();

        if (error || !data?.user) {
          router.replace("/sign-in");
          return;
        }

        const role = data.user.role || "customer";
        const dashboard = getRoleMeta(role).dashboard;

        router.replace(dashboard);
      } catch (error) {
        console.error("Google authentication failed:", error);
        router.replace("/sign-in");
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-lg font-semibold">
          Verifying your account...
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Please wait while we redirect you.
        </p>
      </div>
    </div>
  );
}
