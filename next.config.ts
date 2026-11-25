import type { NextConfig } from "next";

/** Foto galeri disimpan di bucket publik Supabase; tanpa ini next/image menolak URL-nya. */
function galleryRemotePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return [];

  try {
    return [
      {
        protocol: "https",
        hostname: new URL(baseUrl).hostname,
        pathname: "/storage/v1/object/public/gallery/**",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    globalNotFound: true,
  },
  images: {
    remotePatterns: galleryRemotePatterns(),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
