import type { ItemPlatform, ItemStatus } from '@/lib/registry';

const labels: Record<ItemStatus, string> = { beta: 'Beta', new: 'New' };
/** Web is the default, so it carries no chip. */
const platformLabels: Record<Exclude<ItemPlatform, 'web'>, { label: string; title: string }> = {
  mobile: { label: 'Mobile', title: 'Built for Fluent Mobile screens only' },
  shared: { label: 'Shared', title: 'One design that Fluent web and Fluent Mobile both draw' },
};

const chip =
  'rounded-full px-1.5 py-px font-meta text-[10px] tracking-wider whitespace-nowrap text-fg-primary uppercase';

export function StatusChip({ status }: { status: ItemStatus }) {
  return (
    <span
      className={`${chip} bg-surface-sunken data-[status=new]:bg-accent-primary data-[status=new]:text-fg-on-accent`}
      data-status={status}
    >
      {labels[status]}
    </span>
  );
}

export function PlatformChip({ platform }: { platform: ItemPlatform }) {
  if (platform === 'web') return null;
  const { label, title } = platformLabels[platform];
  return (
    <span className={`${chip} border border-border-rim`} data-platform={platform} title={title}>
      {label}
    </span>
  );
}
