import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/favicon-generator",
        destination: "/",
        permanent: true,
      },
      {
        source: "/favicon",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
