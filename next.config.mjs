/** @type {import('next').NextConfig} */

import withPWA from "next-pwa";

const nextConfig = {
  reactStrictMode: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "blobs.vercel.com",   
      },
      {
        protocol: "https",
        hostname: "pub-*.vercel-storage.com", 
      },
    ],
  },
};

// Exporta somente UMA vez (evita o erro GenerateSW multiple times)
export default withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development", // evita duplicação em dev
})(nextConfig);
