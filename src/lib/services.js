
/**
 * Public service reads for server components.
 * Fetch approved services from Express API.
 */

function getApiBaseUrl() {
  return (
    process.env.EXPRESS_API_URL ||
    process.env.API_BASE_URL ||
    "http://localhost:5000"
  ).replace(/\/+$/, "");
}

// Get all approved services
export async function getApprovedServices({ limit = 0 } = {}) {
  const url = new URL(`${getApiBaseUrl()}/api/services`);

  if (limit > 0) {
    url.searchParams.set("limit", String(limit));
  }

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to load services (HTTP ${response.status})`
    );
  }

  const payload = await response.json();

  return Array.isArray(payload?.services)
    ? payload.services
    : [];
}

// Get single approved service by ID
export async function getApprovedServiceById(id) {
  if (!id || typeof id !== "string" || !id.trim()) {
    return null;
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/services/${encodeURIComponent(id.trim())}`,
    {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (response.status === 400 || response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to load service ${id} (HTTP ${response.status})`
    );
  }

  const payload = await response.json();

  if (!payload?.success || !payload?.service) {
    return null;
  }

  return payload.service;
}
