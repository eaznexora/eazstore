/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/qissa',
  assetPrefix: '/qissa',
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
