import type { ItemStatus } from '@/lib/registry';

const labels: Record<ItemStatus, string> = { beta: 'Beta', new: 'New' };

export function StatusChip({ status }: { status: ItemStatus }) {
  return (
    <span
      className='ms-auto rounded-full bg-surface-sunken px-1.5 py-px font-meta text-[10px] tracking-wider text-fg-primary uppercase data-[status=new]:bg-accent-primary data-[status=new]:text-fg-on-accent'
      data-status={status}
    >
      {labels[status]}
    </span>
  );
}
