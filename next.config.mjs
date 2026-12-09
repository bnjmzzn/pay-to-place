/** @type {import('next').NextConfig} */

const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  experimental: {
      agentUpgrade: false,
  },
};

export default nextConfig;
