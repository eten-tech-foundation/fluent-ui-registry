import { cn } from '@/registry/web/lib/cn';

export interface TypeRole {
  utility: string;
  spec: string;
  usage: string;
  sample?: string;
}

/** Each type role rendered in its own face and size. */
export function TypeSpecimen({ roles }: { roles: TypeRole[] }) {
  return (
    <div className='not-prose my-6 divide-y divide-border-subtle overflow-hidden rounded-card border border-border-subtle bg-surface-highlight'>
      {roles.map(role => (
        <div key={role.utility} className='grid gap-2 p-4 sm:grid-cols-[11rem_1fr] sm:gap-6'>
          <div className='flex flex-col gap-0.5'>
            <code className='font-meta text-meta text-fg-primary'>{role.utility}</code>
            <span className='font-meta text-[11px] text-fg-secondary'>{role.spec}</span>
            <span className='text-body-sm text-fg-secondary'>{role.usage}</span>
          </div>
          <p className={cn('min-w-0 truncate text-fg-primary', role.utility)}>
            {role.sample ?? 'In the beginning was the Word'}
          </p>
        </div>
      ))}
    </div>
  );
}
