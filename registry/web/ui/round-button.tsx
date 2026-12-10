'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

const RING = 56;
const RING_WIDTH = 3;
const RADIUS = (RING - RING_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const faces = {
  soft: 'bg-surface-default shadow-soft after:pointer-events-none after:absolute after:-inset-0.5 after:rounded-full after:border after:border-border-rim active:bg-surface-sunken active:shadow-inset',
  flat: 'bg-surface-default active:bg-surface-sunken',
} as const;

export interface RoundButtonProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'aria-label'
> {
  /** The button's name for screen readers, like "Close review". */
  label: string;
  /**
   * `soft` is tactile, for light screens. `flat` is for the dark and blue screens: put it inside a
   * canvas or accent scope.
   */
  variant?: keyof typeof faces;
  /**
   * Inverse, with a light icon: a toggle that's on, like Review's text pane, or the main action on a
   * blue screen, like the range's play knob.
   */
  selected?: boolean;
  /** Set false when `selected` only marks the main action, so it isn't read out as pressed. */
  announceSelected?: boolean;
  /** A word after the icon, like "Record". The circle stretches into a pill at the same height. */
  text?: string;
}

/**
 * Fluent Mobile's 48px round button, which is also its smallest touch target. It sinks while
 * pressed and nudges its icon down 2px. Put a 24px icon inside.
 */
export const RoundButton = React.forwardRef<HTMLButtonElement, RoundButtonProps>(
  function RoundButton(
    {
      label,
      variant = 'soft',
      selected = false,
      announceSelected = true,
      text,
      className,
      children,
      ...props
    },
    ref
  ) {
    return (
      <button
        aria-label={label}
        aria-pressed={announceSelected && selected ? true : undefined}
        className={cn(
          'relative inline-flex h-12 min-w-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full text-fg-primary transition-colors duration-press ease-standard outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled) [&_svg]:size-6 [&_svg]:transition-transform [&_svg]:duration-press active:[&_svg]:translate-y-0.5',
          faces[variant],
          selected && 'bg-surface-inverse text-fg-on-inverse active:bg-surface-inverse-muted',
          text ? 'px-4' : 'w-12',
          className
        )}
        data-slot='round-button'
        data-state={selected ? 'on' : 'off'}
        data-variant={variant}
        ref={ref}
        type='button'
        {...props}
      >
        {children}
        {text ? <span className='truncate text-title'>{text}</span> : null}
      </button>
    );
  }
);

export interface ProgressRingProps extends React.ComponentPropsWithoutRef<'span'> {
  /** 0–1. At 0 the ring doesn't show. */
  value: number;
  /** What's in progress, read with the percent, like "Comment played". */
  label: string;
}

/**
 * A 56px ring that fills clockwise from twelve around a `RoundButton`, like a comment playing. The
 * ring and the button are read out separately.
 */
export const ProgressRing = React.forwardRef<HTMLSpanElement, ProgressRingProps>(
  function ProgressRing({ value, label, className, children, ...props }, ref) {
    const clamped = Math.min(1, Math.max(0, value));
    return (
      <span
        className={cn('relative inline-grid size-14 shrink-0 place-items-center', className)}
        data-slot='progress-ring'
        ref={ref}
        {...props}
      >
        <span
          aria-label={label}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={Math.round(clamped * 100)}
          className='absolute inset-0'
          role='progressbar'
        >
          {clamped > 0 ? (
            <svg aria-hidden className='size-full -rotate-90' viewBox={`0 0 ${RING} ${RING}`}>
              <circle
                className='fill-none stroke-fg-inactive'
                cx={RING / 2}
                cy={RING / 2}
                r={RADIUS}
                strokeWidth={RING_WIDTH}
              />
              {/* Linear, so playback's steady updates sweep instead of stalling at each one. */}
              <circle
                className='fill-none stroke-accent-primary transition-[stroke-dashoffset] duration-release ease-linear motion-reduce:transition-none'
                cx={RING / 2}
                cy={RING / 2}
                r={RADIUS}
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
                strokeWidth={RING_WIDTH}
              />
            </svg>
          ) : null}
        </span>
        {children}
      </span>
    );
  }
);
