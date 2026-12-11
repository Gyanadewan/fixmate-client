/**
 * Same-origin fetch helper for the FixMate Express API.
 *
 * Customer pages call routes such as `/api/bookings/*` without a host. The
 * Next.js rewrites (next.config.mjs) forward those requests to Express while
 * keeping the Better Auth cookie on the same origin. Express verifies that
 * cookie in its `verifyToken` middleware.
 */
const baseURL = process.env.NEXT_PUBLIC_API_URL
export async function apiRequest(path, options = {}) {
  const { headers, ...rest } = options;

  let response;

  try {
    response = await fetch(`${baseURL}${path}`, {
      ...rest,

      // Automatically send session cookies with the request
      credentials: "include",

      // Prevent browser caching
      cache: "no-store",

      headers: {
        Accept: "application/json",
        ...(options || {}),
        authorization: "bearer "+ options.token
      },
    });
  } catch (error) {
    throw new Error(
      "Could not reach the FixMate API. Please check your connection and try again."
    );
  }

  let payload = null;

  // Handle empty response and JSON response
  try {
    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      payload = await response.json();
    } else {
      const text = await response.text();
      payload = text ? { message: text } : null;
    }
  } catch {
    payload = null;
  }

  // Handle API errors
  if (!response.ok) {
    const error = new Error(
      payload?.message ||
        payload?.error ||
        `Request failed (HTTP ${response.status})`
    );

    error.status = response.status;
    error.payload = payload;

    throw error;
  }

  return payload ?? {};
}
