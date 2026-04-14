/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow gRPC native modules on the server side
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [...(config.externals || []), "@grpc/grpc-js"];
    }
    return config;
  },
};

module.exports = nextConfig;
