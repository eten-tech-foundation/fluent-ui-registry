import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';

/**
 * Each size's box, stroke, and the gap between segments in radians. Small and large match the
 * stage ring's xs and sm, so a spinner and a ring side by side are drawn alike; the smallest keeps
 * a wider gap so its segments still read apart.
 */
const sizes = {
  xs: { box: 12, stroke: 1.5, gap: 0.3, className: 'size-3' },
  sm: { box: 16, stroke: 1.75, gap: 0.2, className: 'size-4' },
  md: { box: 20, stroke: 2.25, gap: 0.2, className: 'size-5' },
  lg: { box: 24, stroke: 2.625, gap: 0.2, className: 'size-6' },
} as const;

export type SpinnerSize = keyof typeof sizes;

const SEGMENTS = 4;

const TRACK_OPACITY = 0.32;

/** An eighth of the fill animation's 1.6s cycle: the ring fills in four steps, then empties in four. */
const STEP = 200;

/** Rounded, so the server and the browser draw the same path. */
function round(value: number) {
  return Math.round(value * 1000) / 1000;
}

function point(center: number, radius: number, radians: number) {
  return `${round(center + radius * Math.sin(radians))} ${round(center - radius * Math.cos(radians))}`;
}

function segments(size: SpinnerSize) {
  const { box, stroke, gap } = sizes[size];
  const center = box / 2;
  const radius = (box - stroke) / 2;
  const span = (2 * Math.PI) / SEGMENTS;
  return Array.from({ length: SEGMENTS }, (_, i) => {
    const from = i * span + gap / 2;
    const to = (i + 1) * span - gap / 2;
    return `M ${point(center, radius, from)} A ${radius} ${radius} 0 0 1 ${point(center, radius, to)}`;
  });
}

export interface SpinnerProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  size?: SpinnerSize;
  /** Draws it in the tone's solid color, like a progress fill. Unset, it takes the text color. */
  tone?: Tone;
  /**
   * What's working, read to screen readers, like "Uploading take". Leave it out when the words
   * beside it or the control it sits in already say it, and it's hidden from screen readers.
   */
  label?: string;
}

/**
 * A small ring for buttons, rows, and fields, drawn like the stage ring: its four segments fill
 * clockwise one after another, then empty in the same order. It runs counterclockwise in an RTL
 * script, as the stage ring does. Under reduced motion the ring stays full and fades slowly.
 */
export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = 'sm', tone, label, className, ...props },
  ref
) {
  const { box, stroke, className: boxClass } = sizes[size];
  const paths = segments(size);

  return (
    <span
      aria-hidden={label ? undefined : true}
      className={cn('inline-flex shrink-0', boxClass, tone && 'text-tone', className)}
      data-slot='spinner'
      data-tone={tone}
      ref={ref}
      role={label ? 'status' : undefined}
      {...props}
    >
      {/* Important, so the slow fade outranks the tokens' reduced-motion rule, which drops every
          animation to 1ms and would strobe a loop. */}
      <svg
        aria-hidden
        className='size-full motion-reduce:animate-loader-calm! rtl:-scale-x-100'
        fill='none'
        height={box}
        stroke='currentColor'
        strokeWidth={stroke}
        viewBox={`0 0 ${box} ${box}`}
        width={box}
      >
        <g opacity={TRACK_OPACITY}>
          {paths.map(d => (
            <path key={d} d={d} />
          ))}
        </g>
        {paths.map((d, i) => (
          <path
            key={d}
            className='animate-loader-fill motion-reduce:animate-none'
            d={d}
            pathLength={1}
            strokeDasharray='1 2'
            style={{ animationDelay: `${i * STEP}ms` }}
          />
        ))}
      </svg>
      {label ? <span className='sr-only'>{label}</span> : null}
    </span>
  );
});
