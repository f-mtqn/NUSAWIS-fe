import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const backendOrigin = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

/** Backend di komputer sendiri: foto unggahan berasal dari http://localhost:8000/media. */
const backendIsLocal = ["localhost", "127.0.0.1"].includes(new URL(backendOrigin).hostname);

/**
 * `next dev` memblokir JavaScript untuk alamat selain localhost: halaman tampil, tetapi tombol
 * dan slider mati. Alamat IP komputer ini sendiri diizinkan supaya bisa dibuka dari HP / alamat
 * "Network". Hanya berlaku saat development.
 */
const ownAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4")
  .map((address) => address.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: ownAddresses,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Next.js 16 menolak gambar dari IP lokal; dibuka hanya bila backend memang lokal.
    dangerouslyAllowLocalIP: backendIsLocal,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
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
