import { type LoaderPlugin, llms, loader } from 'fumadocs-core/source';

import { docs } from '@/.source/server';
import { StatusChip } from '@/components/docs/status-chip';

import { getItemStatus } from './registry';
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
        if (!status) return node;
        node.name = (
          <>
            {node.name}
            <StatusChip status={status} />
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
