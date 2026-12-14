/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/coco-n-curry',
  assetPrefix: '/coco-n-curry',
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
