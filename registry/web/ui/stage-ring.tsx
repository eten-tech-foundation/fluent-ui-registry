'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { duration, easing } from '@/registry/web/lib/motion';
import { MAX_SEGMENTS } from '@/registry/web/lib/workflow';

export { countFills, MAX_SEGMENTS } from '@/registry/web/lib/workflow';

/**
 * Each size's box, stroke, check, and the gap between segments in radians. Small rings keep a
 * wider gap so segments still read apart. The check is cut out of the done disc, so it's sized to
 * read as a hole: about half the box.
 */
const sizes = {
  xs: { box: 16, stroke: 1.75, gap: 0.2, check: 8, className: 'size-4' },
  sm: { box: 24, stroke: 2.625, gap: 0.2, check: 12, className: 'size-6' },
  md: { box: 28, stroke: 2.94, gap: 0.18, check: 14, className: 'size-7' },
  xl: { box: 56, stroke: 3.08, gap: 0.1, check: 26, className: 'size-14' },
} as const;

export type StageRingSize = keyof typeof sizes;

export type StageRingKind = 'count' | 'stage';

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
  /** Shows the done state: a solid disc with the check cut out. Defaults to the ring being full. */
  complete?: boolean;
  /**
   * `count` (the default) is an outlined ring, a segment per verse or chapter. `stage` fills each
   * segment in as a solid quarter, split by a cross through the center, so the stages of work never
   * read as a count.
   */
  kind?: StageRingKind;
  size?: StageRingSize;
  /**
   * What the ring shows, read to screen readers, like "Peer check. Drafting done." Leave it out
   * when the words beside the ring already say it, and the ring is hidden from screen readers.
   */
  label?: string;
}

/**
 * How far work has come, as a ring in the current text color: outlined for a count, solid quarters
 * split by a cross for the stages of work. Segments fill clockwise from the top and animate as they change; a
 * continuous ring fills as one arc. Once done, the ring becomes a
 * solid disc with the check cut out of it.
 */
export const StageRing = React.forwardRef<HTMLSpanElement, StageRingProps>(function StageRing(
  { fills, value, complete, kind = 'count', size = 'sm', label, className, ...props },
  ref
) {
  const { box, stroke, gap, check, className: boxClass } = sizes[size];
  const center = box / 2;
  // A stage ring is a pie: each wedge is an arc halfway out, stroked as wide as the radius, so it
  // fills from the center to the edge and still animates with pathLength like the outlined ring.
  const wedges = kind === 'stage';
  const radius = wedges ? center / 2 : (box - stroke) / 2;
  const width = wedges ? center : stroke;
  // The wedges meet with no angle between them; a cross of even width is cut through the center
  // instead, so each wedge has a square corner there. As wide as the count ring's gaps.
  const bar = round(((box - stroke) / 2) * gap);
  // A single unit has no segments to split, so it fills as one arc.
  const continuous = value !== undefined || !fills || fills.length < 2;
  const amounts = continuous
    ? [clamp01(value ?? fills?.[0] ?? 0)]
    : fills.slice(0, MAX_SEGMENTS).map(clamp01);
  const done = complete ?? amounts.every(amount => amount >= 1);
  const still = useReducedMotion() ?? false;
  const id = React.useId().replace(/:/g, '');
  const maskId = `stage-ring-check-${id}`;
  const crossId = `stage-ring-cross-${id}`;
  const checkPath = `M ${center - check * 0.38} ${center + check * 0.02} L ${center - check * 0.1} ${center + check * 0.3} L ${center + check * 0.4} ${center - check * 0.26}`;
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
      data-kind={kind}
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
        {wedges && !continuous && (
          <mask height={box} id={crossId} maskUnits='userSpaceOnUse' width={box} x={0} y={0}>
            <rect fill='white' height={box} width={box} />
            {amounts.map((_, i) => (
              <rect
                fill='black'
                height={center + bar}
                key={i}
                transform={`rotate(${round((i * span * 180) / Math.PI)} ${center} ${center})`}
                width={bar}
                x={center - bar / 2}
                y={0}
              />
            ))}
          </mask>
        )}
        {/* Once the disc is in, the segments step out, so the check's hole shows what's behind. */}
        <motion.g
          animate={{ opacity: done ? 0 : 1 }}
          className='origin-center [transform-box:view-box] rtl:-scale-x-100'
          initial={false}
          mask={wedges && !continuous ? `url(#${crossId})` : undefined}
          stroke='currentColor'
          strokeWidth={width}
          transition={{
            duration: 0,
            delay: done && !still ? settle + duration.enter / 1000 : 0,
          }}
        >
          {continuous ? (
            <>
              <path d={circle(center, radius)} opacity={TRACK_OPACITY} />
              {fill(circle(center, radius), amounts[0], 0)}
            </>
          ) : (
            amounts.map((amount, i) => {
              const d = wedges
                ? arc(center, radius, i * span, (i + 1) * span)
                : arc(center, radius, i * span + gap / 2, (i + 1) * span - gap / 2);
              return (
                <g key={i}>
                  <path d={d} opacity={TRACK_OPACITY} />
                  {fill(d, amount, i * stagger)}
                </g>
              );
            })
          )}
        </motion.g>
        {done && (
          <>
            {/* The check is a hole in the disc, so whatever sits behind the ring shows through it. */}
            <mask height={box} id={maskId} maskUnits='userSpaceOnUse' width={box} x={0} y={0}>
              <rect fill='white' height={box} width={box} />
              <path
                d={checkPath}
                stroke='black'
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={stroke}
              />
            </mask>
            <motion.circle
              animate={{ opacity: 1, scale: 1 }}
              cx={center}
              cy={center}
              data-slot='stage-ring-check'
              fill='currentColor'
              initial={still ? false : { opacity: 0, scale: 0.6 }}
              mask={`url(#${maskId})`}
              r={center}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              transition={{ duration: still ? 0 : duration.enter / 1000, delay: settle, ease }}
            />
          </>
        )}
      </svg>
    </span>
  );
});
