/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone", // Optimized for Azure/Docker deployment
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

module.exports = nextConfig;
