import { cn } from '@/registry/web/lib/cn';

export interface SwatchToken {
  /** Tailwind utility suffix, e.g. `surface-raised` for `bg-surface-highlight`. */
  utility: string;
  /** The CSS variable behind it, e.g. `--sys-surface-highlight`. */
  cssVar: string;
  usage?: string;
}

/** Grid of color roles. Each chip paints the live variable, so it follows mode and theme. */
export function TokenSwatches({
  tokens,
  className,
}: {
  tokens: SwatchToken[];
  className?: string;
}) {
  return (
    <div className={cn('not-prose my-6 grid gap-3 sm:grid-cols-2', className)}>
      {tokens.map(token => (
        <div
          key={token.cssVar}
          className='flex items-center gap-3 rounded-box border border-border-subtle bg-surface-highlight p-2'
        >
          <span
            aria-hidden
            className='size-11 shrink-0 rounded-[calc(var(--brand-radius)-4px)] shadow-[inset_0_0_0_1px_var(--sys-border-subtle)]'
            style={{ background: `var(${token.cssVar})` }}
          />
          <span className='flex min-w-0 flex-col'>
            <code className='truncate font-meta text-meta text-fg-primary'>{token.utility}</code>
            <span className='truncate font-meta text-[11px] text-fg-secondary'>{token.cssVar}</span>
            {token.usage ? (
              <span className='text-body-sm text-fg-secondary'>{token.usage}</span>
            ) : null}
          </span>
        </div>
      ))}
    </div>
  );
}

/** One primitive ramp as a strip, lightest to darkest. */
export function RampStrip({ name, steps }: { name: string; steps: (number | string)[] }) {
  return (
    <div className='not-prose my-3'>
      <p className='mb-1.5 text-overline text-fg-secondary'>{name}</p>
      <div className='flex overflow-hidden rounded-card border border-border-subtle'>
        {steps.map(step => (
          <div key={step} className='flex flex-1 flex-col'>
            <span className='h-12' style={{ background: `var(--${name}-${step})` }} />
            <span className='bg-surface-highlight py-1 text-center font-meta text-[10px] text-fg-secondary'>
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
