const baseURL = "/api/backend";

export async function apiRequest(path, options = {}) {
  const { headers, ...rest } = options;

  let response;

  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    response = await fetch(`${baseURL}${normalizedPath}`, {
      ...rest,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...headers,
      },
    });
  } catch (error) {
    console.error("API Error:", error);
    throw new Error(
      "Could not reach the FixMate API. Please check your connection and try again."
    );
  }

  let payload = null;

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