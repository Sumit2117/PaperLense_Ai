import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['bullmq', 'ioredis'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'arxiv.org' },
    ],
  },
}

export default nextConfig
