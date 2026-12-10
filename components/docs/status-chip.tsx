import type { ItemPlatform, ItemStatus } from '@/lib/registry';

const labels: Record<ItemStatus, string> = { beta: 'Beta', new: 'New' };
const platformLabels: Record<ItemPlatform, string> = { mobile: 'Mobile' };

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
  return (
    <span
      className={`${chip} border border-border-rim`}
      data-platform={platform}
      title='Built for Fluent Mobile screens only'
    >
      {platformLabels[platform]}
    </span>
  );
}
