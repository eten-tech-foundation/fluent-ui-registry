import { cva, type VariantProps } from 'class-variance-authority';

export const buttonBase =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control text-label whitespace-nowrap select-none outline-none transition-[background-color,color,box-shadow,scale] duration-release ease-standard active:scale-[0.98] active:duration-press focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:pointer-events-none disabled:opacity-(--opacity-disabled) aria-busy:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0';

export const buttonVariantStyles = {
  /**
   * The primary action, on web and mobile: the dark inverse surface with light text. It flips with
   * the mode, so it's light on the canvas and accent screens.
   */
  inverse:
    'bg-surface-inverse text-fg-on-inverse hover:bg-[color-mix(in_oklab,var(--sys-surface-inverse),var(--sys-fg-on-inverse)_var(--alpha-12))]',
  /** The brand color, or a tone's. For status, like Approve or Delete, rather than the main action. */
  solid: 'bg-tone text-tone-fg hover:bg-tone-hover',
  soft: 'bg-tone-tint text-tone-ink hover:bg-[color-mix(in_oklab,var(--tone-tint),var(--sys-fg-primary)_var(--alpha-8))]',
  outline:
    'bg-transparent text-fg-primary shadow-[inset_0_0_0_1px_var(--sys-border-rim)] hover:bg-surface-default active:bg-surface-sunken',
  ghost: 'bg-transparent text-fg-primary hover:bg-surface-default active:bg-surface-sunken',
  /**
   * Fluent Mobile's raised button: a raised face inside a thin rim that sinks when pressed. For
   * playback and other hardware-like controls. `data-state="on"` holds it down, like a latched key.
   * Inside canvas and accent it loses the rim and shadow and goes flat.
   */
  tactile:
    'relative bg-surface-default text-fg-primary shadow-tactile after:pointer-events-none after:absolute after:-inset-0.5 after:rounded-[inherit] after:shadow-tactile-rim hover:bg-[color-mix(in_oklab,var(--sys-surface-default),var(--sys-fg-primary)_var(--alpha-8))] active:scale-100 active:bg-surface-sunken active:shadow-tactile-pressed data-[state=on]:bg-surface-sunken data-[state=on]:shadow-tactile-pressed [&_svg]:transition-transform [&_svg]:duration-press active:[&_svg]:translate-y-0.5',
  /** A destructive action in the record red, with no fill, like Delete take in a dialog. */
  danger: 'bg-transparent text-accent-record hover:bg-surface-default active:bg-surface-sunken',
} as const;

export const buttonVariants = cva(buttonBase, {
  variants: {
    variant: buttonVariantStyles,
    size: {
      sm: 'h-8 px-3.5 [&_svg]:size-4',
      md: 'h-[38px] px-[18px] [&_svg]:size-4',
      lg: 'h-11 px-6 [&_svg]:size-5',
      /** Fluent Mobile's dialog button: 52px tall, with the title type. */
      xl: 'h-13 px-6 text-title [&_svg]:size-6',
    },
  },
  compoundVariants: [
    // On mobile's dialogs a ghost button is the quiet way out, like Cancel, so it steps back.
    { variant: 'ghost', size: 'xl', className: 'text-fg-secondary' },
  ],
  defaultVariants: { variant: 'inverse', size: 'md' },
});

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
