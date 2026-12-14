/** @type {import('next').NextConfig} */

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
    {
      source: "/api/backend/:path*",
      destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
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
