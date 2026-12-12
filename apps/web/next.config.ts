import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // packages/shared derlenmemiş TypeScript olarak gelir; Next onu kendisi derlesin.
  transpilePackages: ["@gunluk/shared"],
};

export default nextConfig;
