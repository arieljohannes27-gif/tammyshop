import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  transpilePackages: [
    "@mitchellscab/types",
    "@mitchellscab/design-tokens",
    "@mitchellscab/config",
    "@mitchellscab/database",
    "@mitchellscab/payments",
    "@mitchellscab/maps",
    "@mitchellscab/notifications",
    "@mitchellscab/journey",
    "@mitchellscab/identity",
    "@mitchellscab/community",
  ],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
