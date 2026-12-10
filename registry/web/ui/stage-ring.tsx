'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { duration, easing } from '@/registry/web/lib/motion';
import { MAX_SEGMENTS } from '@/registry/web/lib/workflow';

export { countFills, MAX_SEGMENTS } from '@/registry/web/lib/workflow';

/**
 * Each size's box, stroke, check, and the gap between segments in radians. Small rings keep a
 * wider gap so segments still read apart.
 */
const sizes = {
  xs: { box: 16, stroke: 1.75, gap: 0.2, check: 8, className: 'size-4' },
  sm: { box: 24, stroke: 2.625, gap: 0.2, check: 12, className: 'size-6' },
  md: { box: 28, stroke: 2.94, gap: 0.18, check: 14, className: 'size-7' },
  xl: { box: 56, stroke: 3.08, gap: 0.1, check: 20, className: 'size-14' },
} as const;

export type StageRingSize = keyof typeof sizes;

const TRACK_OPACITY = 0.32;

/** Each segment starts a little after the one before it, so the ring fills in order. */
const STAGGER = 0.04;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Rounded, so the server and the browser draw the same path. */
function round(value: number) {
  return Math.round(value * 1000) / 1000;
}

function point(center: number, radius: number, radians: number) {
  return `${round(center + radius * Math.sin(radians))} ${round(center - radius * Math.cos(radians))}`;
}

/** An arc clockwise from the top, in radians. Segments are never more than half the ring. */
function arc(center: number, radius: number, from: number, to: number) {
  return `M ${point(center, radius, from)} A ${radius} ${radius} 0 0 1 ${point(center, radius, to)}`;
}

/** The whole ring as one path, clockwise from the top. */
function circle(center: number, radius: number) {
  const top = `${center} ${center - radius}`;
  const bottom = `${center} ${center + radius}`;
  return `M ${top} A ${radius} ${radius} 0 0 1 ${bottom} A ${radius} ${radius} 0 0 1 ${top}`;
}

export interface StageRingProps extends Omit<
  React.ComponentPropsWithoutRef<'span'>,
  'children' | 'aria-label'
> {
  /**
   * How full each segment is, 0–1, one entry per segment, up to 12. `ringFills()` gives the four
   * stages of work; `countFills()` gives one segment per verse or chapter.
   */
  fills?: readonly number[];
  /** A continuous ring instead of segments: the share done, 0–1. For more than 12 units. */
  value?: number;
  /** Shows the check. Defaults to the ring being full. */
  complete?: boolean;
  size?: StageRingSize;
  /**
   * What the ring shows, read to screen readers, like "Peer check. Drafting done." Leave it out
   * when the words beside the ring already say it, and the ring is hidden from screen readers.
   */
  label?: string;
}

/**
 * How far work has come, as a ring in the current text color. Segments fill clockwise from the
 * top and animate as they change; a continuous ring fills as one arc. A full ring shows a check.
 */
export const StageRing = React.forwardRef<HTMLSpanElement, StageRingProps>(function StageRing(
  { fills, value, complete, size = 'sm', label, className, ...props },
  ref
) {
  const { box, stroke, gap, check, className: boxClass } = sizes[size];
  const center = box / 2;
  const radius = (box - stroke) / 2;
  // A single unit has no segments to split, so it fills as one arc.
  const continuous = value !== undefined || !fills || fills.length < 2;
  const amounts = continuous
    ? [clamp01(value ?? fills?.[0] ?? 0)]
    : fills.slice(0, MAX_SEGMENTS).map(clamp01);
  const done = complete ?? amounts.every(amount => amount >= 1);
  const still = useReducedMotion() ?? false;
  const ease = [...easing.standard] as [number, number, number, number];
  // Segments fill in turn only as the ring first appears; later changes start at once.
  const [entered, setEntered] = React.useState(false);
  React.useEffect(() => setEntered(true), []);
  const stagger = still || entered ? 0 : STAGGER;
  // The check waits for the last segment to fill, so the step to done can be seen.
  const settle = still ? 0 : duration.release / 1000 + amounts.length * stagger;
  const span = (2 * Math.PI) / amounts.length;
  const fill = (d: string, amount: number, delay: number) => (
    <motion.path
      animate={{ pathLength: amount, opacity: amount > 0 ? 1 : 0 }}
      d={d}
      data-fill={amount}
      initial={still ? false : { pathLength: 0, opacity: 0 }}
      transition={{ duration: still ? 0 : duration.release / 1000, delay, ease }}
    />
  );

  return (
    <span
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn('relative inline-flex shrink-0', boxClass, className)}
      data-segments={continuous ? 'continuous' : amounts.length}
      data-slot='stage-ring'
      data-state={done ? 'complete' : 'in-progress'}
      ref={ref}
      role={label ? 'img' : undefined}
      {...props}
    >
      <svg
        aria-hidden
        className='size-full'
        fill='none'
        height={box}
        viewBox={`0 0 ${box} ${box}`}
        width={box}
      >
        <g
          className='origin-center [transform-box:view-box] rtl:-scale-x-100'
          stroke='currentColor'
          strokeWidth={stroke}
        >
          {continuous ? (
            <>
              <path d={circle(center, radius)} opacity={TRACK_OPACITY} />
              {fill(circle(center, radius), amounts[0], 0)}
            </>
          ) : (
            amounts.map((amount, i) => {
              const d = arc(center, radius, i * span + gap / 2, (i + 1) * span - gap / 2);
              return (
                <g key={i}>
                  <path d={d} opacity={TRACK_OPACITY} />
                  {fill(d, amount, i * stagger)}
                </g>
              );
            })
          )}
        </g>
        {done && (
          <motion.path
            animate={{ opacity: 1, scale: 1 }}
            d={`M ${center - check * 0.38} ${center + check * 0.02} L ${center - check * 0.1} ${center + check * 0.3} L ${center + check * 0.4} ${center - check * 0.26}`}
            data-slot='stage-ring-check'
            initial={still ? false : { opacity: 0, scale: 0.6 }}
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={stroke}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            transition={{ duration: still ? 0 : duration.enter / 1000, delay: settle, ease }}
          />
        )}
      </svg>
    </span>
  );
});
