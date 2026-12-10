/** @type {import('next').NextConfig} */
const expressApiUrl = (
  process.env.EXPRESS_API_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

const nextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },

  // All application APIs live in the Express server. These rewrites keep the
  // existing same-origin fetch calls (and Better Auth cookies) intact while
  // proxying them to Express, so the frontend needs no code changes.
  async rewrites() {
    return [
      { source: "/api/admin", destination: `${expressApiUrl}/api/admin` },
      {
        source: "/api/admin/:path*",
        destination: `${expressApiUrl}/api/admin/:path*`,
      },
      {
        source: "/api/technician",
        destination: `${expressApiUrl}/api/technician`,
      },
      {
        source: "/api/technician/:path*",
        destination: `${expressApiUrl}/api/technician/:path*`,
      },
      {
        source: "/api/bookings",
        destination: `${expressApiUrl}/api/bookings`,
      },
      {
        source: "/api/bookings/:path*",
        destination: `${expressApiUrl}/api/bookings/:path*`,
      },
      {
        source: "/api/services",
        destination: `${expressApiUrl}/api/services`,
      },
      {
        source: "/api/services/:path*",
        destination: `${expressApiUrl}/api/services/:path*`,
      },
      {
        source: "/api/payments/:path*",
        destination: `${expressApiUrl}/api/payments/:path*`,
      },
      {
        source: "/api/reviews",
        destination: `${expressApiUrl}/api/reviews`,
      },
      {
        source: "/api/reviews/:path*",
        destination: `${expressApiUrl}/api/reviews/:path*`,
      },
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
