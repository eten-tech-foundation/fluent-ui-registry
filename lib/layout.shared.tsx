import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

import { LogoMark } from '@/registry/web/ui/logo';

import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className='inline-flex items-center gap-2 font-display text-[17px] font-bold tracking-tight text-tone-ink'>
          <LogoMark className='h-3.5' />
          {appName}
        </span>
      ),
    },
    links: [{ text: 'Prototypes', url: '/prototype' }],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
