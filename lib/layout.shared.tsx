import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

import { FluentMark } from '@/components/docs/fluent-mark';

import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className='inline-flex items-center gap-2 font-display text-[17px] font-bold tracking-tight text-tone-ink'>
          <FluentMark className='h-3.5 w-auto' />
          {appName}
        </span>
      ),
    },
    links: [
      { text: 'Book example', url: '/examples/project' },
      { text: 'Review example', url: '/examples/passage' },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
