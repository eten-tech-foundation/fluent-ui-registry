import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import type { Tone } from '@/registry/web/lib/tone';
import { logoMarkBlades, logoMarkViewBox } from '@/registry/web/ui/logo';

/** Heights; the width follows the mark. */
const sizes = {
  sm: 'h-4',
  md: 'h-6',
  lg: 'h-10',
  xl: 'h-16',
} as const;

export type LoaderSize = keyof typeof sizes;

interface Motion {
  animation: string;
  /** When each blade starts, top to bottom, in ms. */
  delays: readonly [number, number, number];
  /** Which blades play the animation backward, top to bottom. */
  backward?: readonly [boolean, boolean, boolean];
  /** Rests the mark faintly under the moving blades. */
  track?: boolean;
}

const variants = {
  write: { animation: 'animate-loader-write', delays: [0, 140, 280] },
  stream: { animation: 'animate-loader-stream', delays: [0, 160, 320], track: true },
  pulse: { animation: 'animate-loader-pulse', delays: [0, 180, 360] },
  upload: { animation: 'animate-loader-lift', delays: [600, 300, 0] },
  download: {
    animation: 'animate-loader-lift',
    delays: [0, 300, 600],
    backward: [true, true, true],
  },
  sync: {
    animation: 'animate-loader-stream',
    delays: [0, 0, 0],
    backward: [false, true, false],
    track: true,
  },
} satisfies Record<string, Motion>;

export type LoaderVariant = keyof typeof variants;

export interface LoaderProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * `write` draws each blade in and carries it off the end. `stream` runs a current through a
   * resting mark. `pulse` brightens one blade after another, for the quietest wait. For syncing,
   * `upload` lifts the blades from the bottom up, `download` drops them from the top down, and
   * `sync` runs the middle blade's current against the outer two.
   */
  variant?: LoaderVariant;
  size?: LoaderSize;
  /**
   * Blades in the tone's solid color, like a progress fill. Unset, they take the brand's ink, which
   * reads on hardware, canvas, and accent.
   */
  tone?: Tone;
  /**
   * What's loading, read to screen readers, like "Loading Mark 14". Leave it out when words beside
   * the loader already say it, and the loader is hidden from screen readers.
   */
  label?: string;
}

/**
 * The Fluent mark, moving while a page, panel, or the app loads or syncs. It never mirrors in an
 * RTL script, since it's the logo. Under reduced motion the blades hold still and the whole mark
 * fades slowly.
 */
export const Loader = React.forwardRef<HTMLSpanElement, LoaderProps>(function Loader(
  { variant = 'write', size = 'md', tone, label, className, ...props },
  ref
) {
  const motion: Motion = variants[variant];

  return (
    <span
      aria-hidden={label ? undefined : true}
      className={cn('inline-flex shrink-0', tone ? 'text-tone' : 'text-tone-ink', className)}
      data-slot='loader'
      data-tone={tone}
      data-variant={variant}
      ref={ref}
      role={label ? 'status' : undefined}
      {...props}
    >
      {/* The sweep clears the longest blade plus its slant; the slant matches the blades' ends.
          Important, so the slow fade outranks the tokens' reduced-motion rule, which drops every
          animation to 1ms and would strobe a loop. */}
      <svg
        aria-hidden
        className={cn(
          'aspect-[517.5/392.9] w-auto overflow-visible motion-reduce:animate-loader-calm!',
          '[--loader-band:120px] [--loader-lift:80px] [--loader-slant:80px] [--loader-sweep:500px]',
          sizes[size]
        )}
        fill='currentColor'
        viewBox={logoMarkViewBox}
      >
        {motion.track && (
          <g className='opacity-32 motion-reduce:opacity-100'>
            {logoMarkBlades.map(d => (
              <path key={d} d={d} />
            ))}
          </g>
        )}
        {logoMarkBlades.map((d, i) => (
          <path
            key={d}
            className={cn(
              motion.animation,
              'motion-reduce:animate-none',
              motion.track && 'motion-reduce:hidden'
            )}
            d={d}
            style={{
              animationDelay: `${motion.delays[i]}ms`,
              animationDirection: motion.backward?.[i] ? 'reverse' : undefined,
            }}
          />
        ))}
      </svg>
      {label ? <span className='sr-only'>{label}</span> : null}
    </span>
  );
});
