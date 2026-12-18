import { cva, type VariantProps } from 'class-variance-authority';

import { buttonBase, buttonVariantStyles } from '@/registry/web/ui/button-variants';

export const iconButtonVariants = cva(buttonBase, {
  variants: {
    variant: {
      solid: buttonVariantStyles.solid,
      soft: buttonVariantStyles.soft,
      outline: buttonVariantStyles.outline,
      ghost: buttonVariantStyles.ghost,
      /** Raised in a thin rim, for light screens. Goes flat inside canvas and accent. */
      tactile: buttonVariantStyles.tactile,
      /**
       * Fluent Mobile's flat round button, for the black canvas and blue accent screens: put it
       * inside a canvas or accent scope. It darkens while pressed and nudges its icon down.
       */
      flat: 'bg-surface-default text-fg-primary hover:bg-[color-mix(in_oklab,var(--sys-surface-default),var(--sys-fg-primary)_var(--alpha-8))] active:scale-100 active:bg-surface-sunken [&_svg]:transition-transform [&_svg]:duration-press active:[&_svg]:translate-y-0.5',
    },
    size: {
      sm: 'h-8 [&_svg]:size-4',
      md: 'h-[38px] [&_svg]:size-5',
      lg: 'h-11 [&_svg]:size-5',
      /** Fluent Mobile's 48px round button, which is also its smallest touch target. */
      xl: 'h-12 min-w-12 [&_svg]:size-6',
    },
    /** A word after the icon stretches the circle into a pill at the same height. */
    withText: { true: 'px-4', false: '' },
  },
  compoundVariants: [
    { withText: false, size: 'sm', className: 'w-8' },
    { withText: false, size: 'md', className: 'w-[38px]' },
    { withText: false, size: 'lg', className: 'w-11' },
    { withText: false, size: 'xl', className: 'w-12' },
  ],
  defaultVariants: { variant: 'ghost', size: 'md', withText: false },
});

/** Selected, on any variant but tactile: inverse, for a toggle that's on or the main action. */
export const iconButtonSelected =
  'bg-surface-inverse text-fg-on-inverse hover:bg-surface-inverse active:bg-surface-inverse-muted';

export type IconButtonVariantProps = Omit<VariantProps<typeof iconButtonVariants>, 'withText'>;
