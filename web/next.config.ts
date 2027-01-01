import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  // The repo root holds package.json / node_modules; trace dependencies from there (matches Vercel).
  outputFileTracingRoot: path.join(__dirname, '..'),
  reactStrictMode: true,
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,

  // /tools has no page of its own — the tool list lives on the home page.
  async redirects() {
    return [
      { source: '/hub', destination: '/dashboard', permanent: true },
      { source: '/tools/voice', destination: '/dashboard#tools', permanent: false },
      { source: '/tools/:tool(fitness|pomodoro|clock)', destination: '/dashboard#tools', permanent: false },
      { source: '/about', destination: '/personal', permanent: true },
      { source: '/analytics', destination: '/dashboard', permanent: false },
    ];
  },

  compiler: {
    // Strip console.log/debug from production bundles (keep error + warn).
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },

  experimental: {
    // Tree-shake heavy barrel imports → faster compiles, smaller client JS.
    optimizePackageImports: ['@supabase/supabase-js', 'recharts', 'lucide-react', 'framer-motion', 'date-fns', 'react-i18next'],
  },

  images: {
    formats: ['image/avif', 'image/webp'],
    // 90 for portfolio photos (hobbies, projects), 75 everywhere else
    qualities: [75, 90],
    // Hosts that project / profile pictures are loaded from through next/image.
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'i.pinimg.com' },
      { protocol: 'https', hostname: 'api.dicebear.com' },
      { protocol: 'https', hostname: 'placehold.co' },
      { protocol: 'https', hostname: 'cdn.simpleicons.org' },
      { protocol: 'https', hostname: 'api.qrserver.com' },
    ],
  },
};

export default nextConfig;
