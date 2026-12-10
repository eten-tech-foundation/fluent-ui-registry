'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/** Per size: height and width floor, how far it sinks, the lip at rest and pressed, the icon. */
const sizes = {
  lg: {
    key: 'h-24 min-w-12',
    well: 'top-1',
    face: 'group-active/key:top-1 group-data-[state=on]/key:top-1',
    lip: 'h-3 group-active/key:h-2 group-data-[state=on]/key:h-2',
    icon: '[&_svg]:size-8',
  },
  sm: {
    key: 'h-12 min-w-14',
    well: 'top-0.5',
    face: 'group-active/key:top-0.5 group-data-[state=on]/key:top-0.5',
    lip: 'h-1.5 group-active/key:h-1 group-data-[state=on]/key:h-1',
    icon: '[&_svg]:size-5',
  },
} as const;

export interface KeyProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'aria-label'> {
  /** The key's name for screen readers, like "Record" or "Pause recording". */
  label: string;
  /** Latched: held down while on, like Play while playing. */
  active?: boolean;
  /**
   * Set false when the label already names the action (Play, then Pause), so a latched key isn't
   * also read out as pressed.
   */
  announceLatched?: boolean;
  /** The highlight lip along the bottom edge. */
  lip?: boolean;
  /** `lg` is Fluent Mobile's 96px player key; `sm` is web's 48px key for a recording deck. */
  size?: keyof typeof sizes;
}

/**
 * A hardware key, raised at rest and sunk into an inset well while pressed or latched. `lg` is
 * Fluent Mobile's 96px player key; `sm` is 48px, for a recording deck on a web page. Disabled fades
 * only the icon, so the key still reads on the dark deck. Put an icon inside; one with its own
 * color, like the red record dot, keeps it.
 */
export const Key = React.forwardRef<HTMLButtonElement, KeyProps>(function Key(
  {
    label,
    active = false,
    announceLatched = true,
    lip = true,
    size = 'lg',
    className,
    children,
    ...props
  },
  ref
) {
  const s = sizes[size];
  return (
    <button
      aria-label={label}
      aria-pressed={announceLatched ? active : undefined}
      className={cn(
        'group/key relative cursor-pointer rounded-[var(--radius-scale-xs)] outline-none select-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-not-allowed',
        s.key,
        className
      )}
      data-slot='key'
      data-size={size}
      data-state={active ? 'on' : 'off'}
      ref={ref}
      type='button'
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0 bottom-0 rounded-[inherit] bg-surface-sunken shadow-inset',
          s.well
        )}
      />
      {/* Only the raised face fades, so the deck never shows through mid-press. */}
      <span
        aria-hidden
        className='absolute inset-0 rounded-[inherit] bg-surface-default shadow-raised transition-opacity duration-press ease-standard group-active/key:opacity-0 group-data-[state=on]/key:opacity-0'
      />
      <span
        className={cn(
          'absolute inset-x-0 top-0 bottom-0 flex items-center justify-center overflow-hidden rounded-[inherit] transition-[top] duration-press ease-standard',
          s.face
        )}
      >
        <span
          className={cn(
            'flex text-fg-secondary transition-colors duration-press ease-standard group-active/key:text-fg-primary group-disabled/key:opacity-(--opacity-disabled) group-data-[state=on]/key:text-fg-primary',
            s.icon
          )}
        >
          {children}
        </span>
        {lip ? (
          <span
            aria-hidden
            className={cn(
              'absolute inset-x-0 bottom-0 bg-surface-highlight transition-[height] duration-press ease-standard',
              s.lip
            )}
            data-slot='key-lip'
          />
        ) : null}
      </span>
    </button>
  );
});

/**
 * The dark chassis keys sit in, with 2px seams between them. Its keys share the width. It pins
 * itself to hardware, so the keys look the same under a canvas or accent screen.
 */
export const KeyDeck = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function KeyDeck({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex gap-0.5 bg-surface-inverse p-0.5 *:flex-1', className)}
        data-mode='hardware'
        data-slot='key-deck'
        ref={ref}
        {...props}
      />
    );
  }
);
