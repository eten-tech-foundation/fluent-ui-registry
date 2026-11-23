'use client';

import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import * as React from 'react';

import { registryNamespace } from '@/lib/shared';

import { DocTabs } from './doc-tabs';

const tabItems = [
  { value: 'cli', label: 'CLI' },
  { value: 'manual', label: 'Manual' },
];

/** CLI command for a registry item, with the copied source under Manual. */
export function InstallTabs({ item, children }: { item: string; children?: React.ReactNode }) {
  const [tab, setTab] = React.useState('cli');
  const command = `pnpm dlx shadcn@latest add ${registryNamespace}/${item}`;

  return (
    <div className='not-prose my-6'>
      <DocTabs
        items={children ? tabItems : tabItems.slice(0, 1)}
        value={tab}
        onValueChange={setTab}
      />
      <div className='mt-2 [&_figure]:my-0'>
        {tab === 'cli' ? (
          <CodeBlock>
            <Pre>
              <code>{command}</code>
            </Pre>
          </CodeBlock>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
