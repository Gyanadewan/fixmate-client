import { headers } from "next/headers";

import { auth } from "@/lib/auth";

export async function getAuthSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

export function getUserRole(user) {
  return String(user?.role || "customer").toLowerCase();
}

/**
 * Route-handler guard. Returns either `{ session }` or a ready JSON response.
 */
export async function requireAdmin() {
  const session = await getAuthSession();

  if (!session?.user) {
    return {
      response: Response.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (getUserRole(session.user) !== "admin") {
    return {
      response: Response.json(
        { error: "Admin access required." },
        { status: 403 }
      ),
    };
  }

  return { session };
}
