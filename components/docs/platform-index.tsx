import Link from 'next/link';

import { getItemsByPlatform, type ItemPlatform } from '@/lib/registry';
import { source } from '@/lib/source';

/** A docs page's URL for a registry item, found by its file name. */
function pageFor(name: string) {
  return source.getPages().find(page => page.slugs.at(-1) === name);
}

/** Every component marked with one platform, linked to its page. Read from registry.json. */
export function PlatformIndex({ platform }: { platform: ItemPlatform }) {
  const items = getItemsByPlatform(platform);
  return (
    <ul>
      {items.map(item => {
        const page = pageFor(item.name);
        const title = page?.data.title ?? item.title ?? item.name;
        return (
          <li key={item.name}>
            {page ? <Link href={page.url}>{title}</Link> : title}
            {page?.data.description ? `: ${page.data.description}` : null}
          </li>
        );
      })}
    </ul>
  );
}
