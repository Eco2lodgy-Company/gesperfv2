/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/gesperf',
  eslint: {
    ignoreDuringBuilds: true, // Désactive ESLint pendant la construction
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
};

// Exporter la configuration
export default nextConfig;
