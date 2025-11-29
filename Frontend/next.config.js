/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'in.images.search.yahoo.com' },
      { protocol: 'https', hostname: 'www.pikpng.com' },
      { protocol: 'https', hostname: 'allpngfree.com' }
    ],
  },
};

module.exports = nextConfig;
