import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace package `@wp/*` đã build ra dist (ESM) nên không cần transpilePackages.
  reactStrictMode: true,
};

export default nextConfig;
