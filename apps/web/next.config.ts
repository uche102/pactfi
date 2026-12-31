import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@pactfi/ui', '@pactfi/types', '@pactfi/sdk'],
};

export default nextConfig;
