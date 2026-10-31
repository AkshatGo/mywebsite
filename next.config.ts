import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: false,
  experimental: {
    // Keeps client bundles smaller by only polyfilling what is imported.
    optimizePackageImports: ["lucide-react", "motion"],
  },
};

export default nextConfig;
