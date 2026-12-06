
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function proxy(request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const { pathname } = request.nextUrl;

  // If user is not logged in
  if (!session) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const role = session.user.role;

  // Redirect users to their own dashboard
  if (
    pathname.startsWith("/dashboard/customer") &&
    role !== "customer"
  ) {
    return NextResponse.redirect(
      new URL(`/dashboard/${role}`, request.url)
    );
  }

  if (
    pathname.startsWith("/dashboard/technician") &&
    role !== "technician"
  ) {
    return NextResponse.redirect(
      new URL(`/dashboard/${role}`, request.url)
    );
  }

  if (
    pathname.startsWith("/dashboard/admin") &&
    role !== "admin"
  ) {
    return NextResponse.redirect(
      new URL(`/dashboard/${role}`, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
  ],
};
