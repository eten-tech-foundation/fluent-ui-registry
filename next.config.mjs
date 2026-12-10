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
          return [
            { source: '/docs', destination: '/docs/getting-started', permanent: false },
            // Key moved to Actions when it became shared. The mobile-only pages moved out of the
            // Mobile section into the group for what they do; the Mobile chip marks them now.
            ...Object.entries({
              key: 'actions',
              'round-button': 'actions',
              'pass-button': 'actions',
              'attention-card': 'data-display',
              'reviewer-avatar': 'data-display',
              word: 'passage',
              'range-waveform': 'passage',
              'take-fan': 'passage',
              'hardware-panel': 'passage',
              'comment-pill': 'passage',
            }).map(([page, group]) => ({
              source: `/docs/components/mobile/${page}`,
              destination: `/docs/components/${group}/${page}`,
              permanent: true,
            })),
            {
              source: '/docs/components/mobile',
              destination: '/docs/getting-started/platforms',
              permanent: true,
            },
          ];
        },
      }),
};

export default withMDX(config);
