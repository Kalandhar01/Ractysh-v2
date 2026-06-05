import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@ractysh/auth", "@ractysh/db", "@ractysh/shared", "@ractysh/types", "@ractysh/ui"]
};

export default nextConfig;
