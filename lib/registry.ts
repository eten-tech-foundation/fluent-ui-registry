import registry from '@/registry.json';

export type ItemStatus = 'beta' | 'new';

/**
 * Which of Fluent's apps a component is for. `web`: the web app only. `mobile`: Fluent Mobile's
 * screens only, like the Hardware panel. `shared`: one design both apps draw, like Cover.
 */
export type ItemPlatform = 'web' | 'mobile' | 'shared';

interface RegistryItemMeta {
  status?: ItemStatus;
  statusSince?: string;
  platform?: ItemPlatform;
}

interface RegistryItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
  meta?: RegistryItemMeta;
}

const items = registry.items as RegistryItem[];

/** A status chip stays up for this many days after `statusSince`. */
export const STATUS_WINDOW_DAYS = 60;

export function getRegistryItem(name: string): RegistryItem | undefined {
  return items.find(item => item.name === name);
}

export function getItemStatus(name: string, now = new Date()): ItemStatus | undefined {
  const meta = getRegistryItem(name)?.meta;
  if (!meta?.status) return undefined;
  if (!meta.statusSince) return meta.status;
  const since = new Date(meta.statusSince);
  const elapsedDays = (now.getTime() - since.getTime()) / 86_400_000;
  return elapsedDays <= STATUS_WINDOW_DAYS ? meta.status : undefined;
}

export function getItemPlatform(name: string): ItemPlatform | undefined {
  return getRegistryItem(name)?.meta?.platform;
}

/** Components by platform, in registry order, for the Platforms page. */
export function getItemsByPlatform(platform: ItemPlatform) {
  return items.filter(item => item.type === 'registry:ui' && item.meta?.platform === platform);
}
