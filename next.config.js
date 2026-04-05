/** @type {import('next').NextConfig} */
const nextConfig = {
  // Exclude rest-app from the build
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  // Configure Turbopack (required for Next.js 16)
  turbopack: {
    root: process.cwd(),
  },
  // Configure image domains for external images
  images: {
    unoptimized: true, // Bypass Vercel image optimization quota (402 errors on free tier)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.vercel.app', // Your Vercel deployment
      },
      {
        protocol: 'https',
        hostname: 'www.silverlobstergh.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'silverlobstergh.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'smartsale-resk.vercel.app',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'sserp-smartsaleerp.s3.eu-west-1.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.s3.eu-west-1.amazonaws.com', // Any S3 bucket in that region
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
