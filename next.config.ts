import type { NextConfig } from "next";

// The car photo host follows whichever Supabase project is configured.
const storageHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : "kzoucxnstpairlwltqct.supabase.co";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverComponentsHmrCache: false,
    // Car photos travel through server actions. Vercel caps a request at 4.5MB.
    serverActions: { bodySizeLimit: "4mb" },
  },

  // Browsers must always fetch the newest service worker.
  headers: async () => [
    {
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
    },
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: storageHost,
      },
      // Photos of the demo stock (prisma/seed-india.mjs).
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "thumb.wikimedia.org" },
    ],
  },
};

export default nextConfig;
