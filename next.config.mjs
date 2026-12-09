import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();
const staticExport = process.env.STATIC_EXPORT === '1';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  ...(staticExport ? { output: 'export' } : {}),
  ...(staticExport
    ? {}
    : {
        async redirects() {
          return [{ source: '/docs', destination: '/docs/getting-started', permanent: false }];
        },
      }),
};

export default withMDX(config);
