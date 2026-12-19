import type { NextConfig } from "next";
const config: NextConfig = {
  serverExternalPackages: ["better-auth", "@better-auth/kysely-adapter", "pg"],
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};
export default config;
