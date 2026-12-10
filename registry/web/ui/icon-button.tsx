'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';
import {
  iconButtonSelected,
  type IconButtonVariantProps,
  iconButtonVariants,
} from '@/registry/web/ui/icon-button-variants';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

export interface IconButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'aria-label'>, IconButtonVariantProps {
  /** Accessible name, also shown as the tooltip. */
  label: string;
  tone?: Tone;
  /**
   * Show the label as a tooltip. Defaults to true, except at `xl`, the touch size, and when `text`
   * already shows a word. Set false when a visible label sits nearby.
   */
  tooltip?: boolean;
  /**
   * A toggle that's on, like a text pane that's open, or the main action on a blue screen. Tactile
   * stays sunk, like a latched key; every other variant turns inverse.
   */
  selected?: boolean;
  /** Set false when `selected` only marks the main action, so it isn't read out as pressed. */
  announceSelected?: boolean;
  /** A word after the icon, like "Record". The circle stretches into a pill at the same height. */
  text?: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    label,
    tone,
    tooltip,
    variant,
    size,
    selected,
    announceSelected = true,
    text,
    className,
    children,
    ...props
  },
  ref
) {
  const showTooltip = tooltip ?? (size !== 'xl' && !text);
  const button = (
    <button
      aria-label={label}
      aria-pressed={selected !== undefined && announceSelected ? selected : undefined}
      className={cn(
        iconButtonVariants({ variant, size, withText: Boolean(text) }),
        selected && variant !== 'tactile' && iconButtonSelected,
        className
      )}
      data-slot='icon-button'
      {...(selected === undefined ? null : { 'data-state': selected ? 'on' : 'off' })}
      data-tone={tone}
      type='button'
      ref={ref}
      {...props}
    >
      {children}
      {text ? (
        <span className={cn('truncate', size === 'xl' ? 'text-title' : 'text-label')}>{text}</span>
      ) : null}
    </button>
  );

  if (!showTooltip) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
});

const RING = 56;
const RING_WIDTH = 3;
const RADIUS = (RING - RING_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export interface ProgressRingProps extends React.ComponentPropsWithoutRef<'span'> {
  /** 0–1. At 0 the ring doesn't show. */
  value: number;
  /** What's in progress, read with the percent, like "Comment played". */
  label: string;
}

/**
 * A 56px ring that fills clockwise from twelve around an `xl` `IconButton`, like a comment
 * playing. The ring and the button are read out separately.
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
