import { cva, type VariantProps } from 'class-variance-authority';

export const buttonBase =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control text-label whitespace-nowrap select-none outline-none transition-[background-color,color,box-shadow,scale] duration-release ease-standard active:scale-[0.98] active:duration-press focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:pointer-events-none disabled:opacity-(--opacity-disabled) aria-busy:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0';

export const buttonVariantStyles = {
  solid: 'bg-tone text-tone-fg hover:bg-tone-hover',
  soft: 'bg-tone-tint text-tone-ink hover:bg-[color-mix(in_oklab,var(--tone-tint),var(--sys-fg-primary)_6%)]',
  outline:
    'bg-transparent text-fg-primary shadow-[inset_0_0_0_1px_var(--sys-border-rim)] hover:bg-surface-default active:bg-surface-sunken',
  ghost: 'bg-transparent text-fg-primary hover:bg-surface-default active:bg-surface-sunken',
} as const;

export const buttonVariants = cva(buttonBase, {
  variants: {
    variant: buttonVariantStyles,
    size: {
      sm: 'h-8 px-3.5 [&_svg]:size-4',
      md: 'h-[38px] px-[18px] [&_svg]:size-4',
      lg: 'h-11 px-6 [&_svg]:size-5',
    },
  },
  defaultVariants: { variant: 'solid', size: 'md' },
});

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
