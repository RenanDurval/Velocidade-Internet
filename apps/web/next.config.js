/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@speedtest-gaming/core", "@speedtest-gaming/ui"],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        child_process: false,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
