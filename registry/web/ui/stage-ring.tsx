'use client';

import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { duration, easing } from '@/registry/web/lib/motion';
import { isComplete, type RingFills } from '@/registry/web/lib/workflow';

const sizes = {
  sm: { box: 24, stroke: 2.5 },
  md: { box: 28, stroke: 2.6 },
} as const;

/** The space between segments, in px along the ring. */
const GAP = 2;

const TRACK_OPACITY = 0.32;

/** Each segment starts a little after the one before it, so the ring fills in order. */
const STAGGER = 0.06;

function point(center: number, radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return `${center + radius * Math.sin(radians)} ${center - radius * Math.cos(radians)}`;
}

function arc(center: number, radius: number, from: number, to: number) {
  return `M ${point(center, radius, from)} A ${radius} ${radius} 0 0 1 ${point(center, radius, to)}`;
}

export interface StageRingProps extends Omit<
  React.ComponentPropsWithoutRef<'span'>,
  'children' | 'aria-label'
> {
  /** How full each stage of work is: drafting, peer, community, advanced. See `ringFills`. */
  fills: RingFills;
  size?: 'sm' | 'md';
  /** What the ring shows, read to screen readers, like "Peer check. Drafting done." */
  label: string;
}

/**
 * How far a passage, chapter, or book has moved through the four stages of work. Segments fill
 * clockwise from the top, in the current text color, and animate as they change. Once every stage
 * is done, it turns into a check.
 */
export const StageRing = React.forwardRef<HTMLSpanElement, StageRingProps>(function StageRing(
  { fills, size = 'sm', label, className, ...props },
  ref
) {
  const maskId = `stage-ring-${React.useId().replace(/[^\w-]/g, '')}`;
  const { box, stroke } = sizes[size];
  const center = box / 2;
  const radius = (box - stroke) / 2;
  const gap = ((GAP / radius) * 180) / Math.PI;
  const done = isComplete(fills);
  const still = useReducedMotion() ?? false;
  const ease = [...easing.standard] as [number, number, number, number];
  // Segments fill in turn only as the ring first appears; later changes start at once.
  const [entered, setEntered] = React.useState(false);
  React.useEffect(() => setEntered(true), []);
  const stagger = still || entered ? 0 : STAGGER;
  // The check waits for the last segment to finish filling, so the step to done can be seen.
  const settle = still ? 0 : duration.release / 1000 + 3 * stagger;

  return (
    <span
      aria-label={label}
      className={cn('inline-flex shrink-0', size === 'sm' ? 'size-6' : 'size-7', className)}
      data-slot='stage-ring'
      data-state={done ? 'complete' : 'in-progress'}
      ref={ref}
      role='img'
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
        <motion.g
          animate={{ opacity: done ? 0 : 1 }}
          className='origin-center [transform-box:view-box] rtl:-scale-x-100'
          initial={false}
          stroke='currentColor'
          strokeWidth={stroke}
          transition={{
            duration: still ? 0 : duration.exit / 1000,
            delay: done ? settle : 0,
            ease,
          }}
        >
          {fills.map((fill, i) => {
            const from = i * 90 + gap / 2;
            const to = (i + 1) * 90 - gap / 2;
            const amount = Math.min(1, Math.max(0, fill));
            return (
              <g key={i}>
                <path d={arc(center, radius, from, to)} opacity={TRACK_OPACITY} />
                <motion.path
                  animate={{ pathLength: amount }}
                  d={arc(center, radius, from, to)}
                  data-fill={amount}
                  initial={still ? false : { pathLength: 0 }}
                  transition={{
                    duration: still ? 0 : duration.release / 1000,
                    delay: i * stagger,
                    ease,
                  }}
                />
              </g>
            );
          })}
        </motion.g>
        {done && (
          <>
            <mask id={maskId}>
              <rect fill='white' height={box} width={box} />
              <path
                d={`M ${box * 0.3} ${box * 0.52} L ${box * 0.44} ${box * 0.65} L ${box * 0.7} ${box * 0.37}`}
                stroke='black'
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={box * 0.1}
              />
            </mask>
            <motion.circle
              animate={{ opacity: 1, scale: 1 }}
              cx={center}
              cy={center}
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
