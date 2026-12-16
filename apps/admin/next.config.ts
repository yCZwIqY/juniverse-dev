import type { NextConfig } from 'next';
import path from 'path';

// next-pwa는 CJS 전용이라 import 문으로 가져올 수 없다. next.config는 동기
// 평가라 동적 import도 쓸 수 없어서 require가 유일한 방법이다.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require('next-pwa')({
  dest: 'public',
});

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL('https://bucket-2w6800.s3.ap-northeast-2.amazonaws.com/**')],
  },
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../../'),
  transpilePackages: ['components'],
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default withPWA(nextConfig);