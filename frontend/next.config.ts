import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // a small self-contained server for the Docker image
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser only talks to this site; Next.js passes /api/* on to Spring Boot.
  // Same origin for the browser = no CORS, and the login cookie is a first-party cookie.
  async rewrites() {
    const backend = process.env.BACKEND_URL ?? "http://localhost:8080";
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
  images: {
    localPatterns: [{ pathname: "/api/uploads/**", search: "" }], // development
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**", search: "" }],
  },
};

export default nextConfig;
