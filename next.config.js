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
  // Configure image domains for external images
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.silverlobstergh.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'sserp-smartsaleerp.s3.eu-west-1.amazonaws.com',
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
