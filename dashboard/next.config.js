/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy OpenClaw gateway API calls in development
  async rewrites() {
    return [
      {
        source: "/api/openclaw/:path*",
        destination: `${process.env.OPENCLAW_GATEWAY_URL || "http://localhost:18789"}/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
