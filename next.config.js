/** @type {import('next').NextConfig} */
const apiOrigin = (
  process.env.ZULU_API_ORIGIN ||
  process.env.NEXT_PUBLIC_ZULU_FUND_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/$/, "");

const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};
module.exports = nextConfig;
