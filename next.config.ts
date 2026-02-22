import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "plant.id" },
      { protocol: "https", hostname: "*.plant.id" },
    ],
  },
};

export default nextConfig;
