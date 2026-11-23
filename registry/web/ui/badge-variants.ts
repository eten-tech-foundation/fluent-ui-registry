import { cva, type VariantProps } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex h-[22px] w-fit shrink-0 items-center gap-1 rounded-chip px-2 text-meta whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        soft: 'bg-tone-tint text-tone-ink',
        solid: 'bg-tone text-tone-fg',
        outline: 'text-fg-secondary shadow-[inset_0_0_0_1px_var(--sys-border-subtle)]',
      },
    },
    defaultVariants: { variant: 'soft' },
  }
);

export type BadgeVariantProps = VariantProps<typeof badgeVariants>;
