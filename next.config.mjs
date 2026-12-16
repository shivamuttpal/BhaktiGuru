/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The legal pages read src/legal/*.md at build time; make sure the files ship.
  outputFileTracingIncludes: { '/[slug]': ['./src/legal/**/*'] },
  async headers() {
    return [
      {
        // Large photographic assets never change name, so cache them hard.
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
