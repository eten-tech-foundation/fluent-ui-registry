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
              'pass-button': 'actions',
              'attention-card': 'data-display',
              word: 'passage',
              'range-waveform': 'passage',
              'take-fan': 'passage',
              'hardware-panel': 'passage',
            }).map(([page, group]) => ({
              source: `/docs/components/mobile/${page}`,
              destination: `/docs/components/${group}/${page}`,
              permanent: true,
            })),
            // Reviewer avatar became Avatar's generated faces, and Comment pill Note card's compact
            // size. Both old addresses, in the Mobile section and in their group, land on the merge.
            ...Object.entries({
              'data-display/reviewer-avatar': 'data-display/avatar',
              'passage/comment-pill': 'passage/note-card',
              // Round button became Icon button's Xl size, in tactile and flat.
              'actions/round-button': 'actions/icon-button',
              // Pass button went with Range Review's turns; Write a comment is an Icon button.
              'actions/pass-button': 'actions/icon-button',
            }).flatMap(([from, to]) =>
              [from, `mobile/${from.split('/')[1]}`].map(old => ({
                source: `/docs/components/${old}`,
                destination: `/docs/components/${to}`,
                permanent: true,
              }))
            ),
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
