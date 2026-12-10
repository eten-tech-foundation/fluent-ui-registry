import registry from '@/registry.json';

export type ItemStatus = 'beta' | 'new';

/** Set on items built only for Fluent Mobile's screens, like the hardware keys. */
export type ItemPlatform = 'mobile';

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
