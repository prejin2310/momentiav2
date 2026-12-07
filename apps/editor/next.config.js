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
    return [{ source: "/:path*", headers }];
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
  transpilePackages: [
    "@repo/ui",
    "@repo/storage",
    "@repo/themes",
    "@repo/theme-engine",
    "@repo/config",
    "@repo/content",
  ],
};
export default nextConfig;
