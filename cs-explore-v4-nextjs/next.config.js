/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactMaxHeadersLength: 32768,

  experimental: {
    serverActions: {},
    allowedDevOrigins: ['https://cs-explore-dev.beta.contentsquare.com'],
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  env: {
    NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  },
};

module.exports = nextConfig;
