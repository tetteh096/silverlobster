/** @type {import('next').NextConfig} */
const nextConfig = {
  // Exclude rest-app from the build
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  // Configure Turbopack (required for Next.js 16)
  turbopack: {},
  // Set workspace root to silence the warning about multiple lockfiles
  experimental: {
    turbo: {
      root: process.cwd(),
    },
  },
};

module.exports = nextConfig;
