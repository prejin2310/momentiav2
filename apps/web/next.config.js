import { applicationSecurityHeaders } from "@repo/config";
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    const headers = [...applicationSecurityHeaders];
    if (process.env.NODE_ENV === "production")
      headers.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000",
      });
    return [
      { source: "/:path*", headers },
      ...["/dashboard/:path*", "/profile", "/invitations"].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "CDN-Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      })),
      {
        source: "/invitation-expired",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "CDN-Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
  async rewrites() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId || !/^[a-z0-9-]+$/.test(projectId)) return [];
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${projectId}.firebaseapp.com/__/auth/:path*`,
      },
    ];
  },
  // Allow the local address used for previews on a phone on the same network.
  allowedDevOrigins: ["192.168.1.6"],
  transpilePackages: ["@repo/storage"],
};

export default nextConfig;
