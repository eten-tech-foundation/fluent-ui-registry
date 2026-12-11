import { type LoaderPlugin, llms, loader } from 'fumadocs-core/source';

import { docs } from '@/.source/server';
import { PlatformChip, StatusChip } from '@/components/docs/status-chip';

import { getItemPlatform, getItemStatus } from './registry';
import { docsRoute } from './shared';

function registryStatusPlugin(): LoaderPlugin {
  return {
    name: 'fluent:registry-status',
    transformPageTree: {
      file(node, filePath) {
        if (!filePath?.startsWith('components/')) return node;
        const itemName = filePath
          .split('/')
          .pop()
          ?.replace(/\.mdx?$/, '');
        const status = itemName ? getItemStatus(itemName) : undefined;
        const found = itemName ? getItemPlatform(itemName) : undefined;
        const platform = found === 'web' ? undefined : found;
        if (!status && !platform) return node;
        node.name = (
          <>
            {node.name}
            <span className='ms-auto flex shrink-0 gap-1'>
              {platform ? <PlatformChip platform={platform} /> : null}
              {status ? <StatusChip status={status} /> : null}
            </span>
          </>
        );
        return node;
      },
    },
  };
}

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [registryStatusPlugin()],
});

export const docsLlms = llms(source, {
  renderPage: async page => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
