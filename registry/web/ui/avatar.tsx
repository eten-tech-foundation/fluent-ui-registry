'use client';

/*
 * Generated faces port the "beam" variant of Boring Avatars
 * (https://github.com/boringdesigners/boring-avatars), as Fluent Mobile does: the same name gives
 * the same face on every device, with nothing uploaded. Each face is one category hue over its
 * tint, the body always sits off center so the tint shows, and the inks are bone/950 and bone/50.
 *
 * MIT License
 *
 * Copyright (c) 2021 boringdesigners
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or
 * substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
 * NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
 * DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
 * OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import { Avatar as AvatarPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

const sizes = {
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-[12px]',
  lg: 'size-10 text-[14px]',
  xl: 'size-12 text-[14px]',
} as const;

/** How far each avatar tucks under the last, and the cutout that leaves a 2px gap around it. */
const overlaps = {
  sm: '-space-x-1 [--cut-at:8px] [--cut-r:14px]',
  md: '-space-x-2 [--cut-at:8px] [--cut-r:18px]',
  lg: '-space-x-2.5 [--cut-at:10px] [--cut-r:22px]',
  xl: '-space-x-3 [--cut-at:12px] [--cut-r:26px]',
} as const;

/**
 * Each avatar but the last is masked where the next one overlaps, so the gap shows whatever the
 * stack sits on instead of a ring painted in one surface color.
 */
const cutout =
  '[&>*:not(:last-child)]:[mask-image:radial-gradient(circle_at_calc(100%_+_var(--cut-at))_50%,transparent_var(--cut-r),#000_calc(var(--cut-r)_+_0.5px))] rtl:[&>*:not(:last-child)]:[mask-image:radial-gradient(circle_at_calc(0%_-_var(--cut-at))_50%,transparent_var(--cut-r),#000_calc(var(--cut-r)_+_0.5px))]';

/** A 2px gap in the page color, then, for the rings that pick a person out, 2px of ink or amber. */
const rings = {
  none: '',
  gap: 'ring-2 ring-bg-default',
  selected: 'ring-2 ring-fg-primary ring-offset-2 ring-offset-bg-default',
  recording: 'ring-2 ring-accent-comment ring-offset-2 ring-offset-bg-default',
} as const;

type AvatarSize = keyof typeof sizes;
export type AvatarRing = keyof typeof rings;

const StackSizeContext = React.createContext<AvatarSize | null>(null);

/** The initials' size for an avatar measured in px. */
function nearestSize(px: number): AvatarSize {
  if (px < 28) return 'sm';
  if (px < 36) return 'md';
  if (px < 44) return 'lg';
  return 'xl';
}

// Generated faces

const BOX = 36;
const MIN_OFFSET = BOX / 4;

/**
 * Fluent Mobile's six face hues, in turn order. The ink is whichever of the two reads better on the
 * hue, worked out from mobile's colors.
 */
const hues = [
  { hue: 'green', color: 'var(--sys-cat-green)', ink: 'light' },
  { hue: 'pink', color: 'var(--sys-cat-pink)', ink: 'dark' },
  { hue: 'purple', color: 'var(--sys-cat-purple)', ink: 'light' },
  { hue: 'yellow', color: 'var(--sys-cat-yellow)', ink: 'dark' },
  { hue: 'orange', color: 'var(--sys-cat-orange)', ink: 'dark' },
  // Faces use blue-500, not the brand blue, as mobile's avatar colors do.
  { hue: 'blue', color: 'var(--blue-500)', ink: 'dark' },
] as const;
const inks = { dark: 'var(--bone-950)', light: 'var(--bone-50)' };

/** The name's hash code, as mobile works it out, made positive. */
export function nameHash(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash &= hash;
  }
  return Math.abs(hash);
}

const digit = (n: number, place: number) => Math.floor((n / Math.pow(10, place)) % 10);
const unit = (n: number, range: number, index?: number) => {
  const value = n % range;
  return index && digit(n, index) % 2 === 0 ? -value : value;
};

function offCenter(x: number, y: number): [number, number] {
  const length = Math.hypot(x, y);
  if (length >= MIN_OFFSET) return [x, y];
  if (length === 0) return [MIN_OFFSET / Math.SQRT2, MIN_OFFSET / Math.SQRT2];
  return [(x * MIN_OFFSET) / length, (y * MIN_OFFSET) / length];
}

/** The face for a name: its hue (by turn when given, else by name) and the beam geometry. */
export function avatarFace(name: string, turn?: number) {
  const n = nameHash(name);
  const { color, ink } = hues[(turn ?? n) % hues.length];
  const preX = unit(n, 10, 1);
  const preY = unit(n, 10, 2);
  const [x, y] = offCenter(preX < 5 ? preX + BOX / 9 : preX, preY < 5 ? preY + BOX / 9 : preY);
  return {
    face: color,
    // 35% is mobile's own tint and stays as is: a known exception to the fixed alpha steps.
    tint: `color-mix(in oklab, ${color} 35%, var(--bone-50))`,
    ink: inks[ink],
    x,
    y,
    rotate: unit(n, 360),
    circle: digit(n, 1) % 2 === 0,
    openMouth: digit(n, 2) % 2 === 0,
    eyeSpread: unit(n, 5),
    mouthSpread: unit(n, 3),
    faceRotate: unit(n, 10, 3),
    faceX: x > BOX / 6 ? x / 2 : unit(n, 8, 1),
    faceY: y > BOX / 6 ? y / 2 : unit(n, 7, 2),
  };
}

/**
 * The people in a session, in turn order. Inside it, a face's hue comes from the person's turn, so
 * up to six people never share one. Outside it, or for anyone not in it, from their name.
 */
export const AvatarTurnOrder = React.createContext<readonly string[]>([]);

function AvatarFace({ name }: { name: string }) {
  const turn = React.useContext(AvatarTurnOrder).indexOf(name);
  const f = avatarFace(name, turn < 0 ? undefined : turn);
  const clipId = `face-${React.useId().replace(/[^\w-]/g, '')}`;
  const center = BOX / 2;
  return (
    <svg
      aria-hidden
      className='absolute inset-0 size-full'
      data-slot='avatar-face'
      viewBox={`0 0 ${BOX} ${BOX}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect height={BOX} rx={center} width={BOX} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect fill={f.tint} height={BOX} width={BOX} />
        <rect
          fill={f.face}
          height={BOX}
          rx={f.circle ? BOX : BOX / 6}
          transform={`translate(${f.x} ${f.y}) rotate(${f.rotate} ${center} ${center})`}
          width={BOX}
        />
        <g
          transform={`translate(${f.faceX} ${f.faceY}) rotate(${f.faceRotate} ${center} ${center})`}
        >
          {f.openMouth ? (
            <path
              d={`M15 ${19 + f.mouthSpread}c2 1 4 1 6 0`}
              fill='none'
              stroke={f.ink}
              strokeLinecap='round'
              strokeWidth={1.4}
            />
          ) : (
            <path d={`M13,${19 + f.mouthSpread} a1,0.75 0 0,0 10,0`} fill={f.ink} />
          )}
          <rect fill={f.ink} height={2.8} rx={1} width={2} x={13.75 - f.eyeSpread} y={14} />
          <rect fill={f.ink} height={2.8} rx={1} width={2} x={19.75 + f.eyeSpread} y={14} />
        </g>
      </g>
    </svg>
  );
}

// Avatar

export interface AvatarProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  /**
   * `sm` 24, `md` 32, `lg` 40, or `xl` 48, or a size in px, like mobile's 28 on markers and 132 for
   * the handover. Defaults to the enclosing AvatarStack's size, or `md`.
   */
  size?: AvatarSize | number;
  /**
   * Draws a generated face for this name in place of initials: the same face every time, colored
   * by the person's turn inside `AvatarTurnOrder`, else by their name. A photo inside covers it.
   */
  name?: string;
  /**
   * `gap` rings it in the page color, for avatars that overlap or sit on a marker. `selected` and
   * `recording` add an ink or comment-amber ring outside that.
   */
  ring?: AvatarRing;
  /**
   * Names the avatar for screen readers. Leave it out when a row or marker around it already names
   * the person: a face without one is hidden from them.
   */
  label?: string;
}

export const Avatar = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(function Avatar(
  { className, size: sizeProp, name, ring = 'none', label, style, children, ...props },
  ref
) {
  const stackSize = React.useContext(StackSizeContext);
  const size = sizeProp ?? stackSize ?? 'md';
  const px = typeof size === 'number' ? size : undefined;
  return (
    <AvatarPrimitive.Root
      aria-hidden={name && !label ? true : undefined}
      aria-label={label}
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full font-ui select-none',
        !name && 'bg-surface-inverse text-fg-on-inverse',
        sizes[typeof size === 'number' ? nearestSize(size) : size],
        rings[ring],
        className
      )}
      data-ring={ring === 'none' ? undefined : ring}
      data-size={typeof size === 'number' ? undefined : size}
      data-slot='avatar'
      ref={ref}
      role={label ? 'img' : undefined}
      style={px === undefined ? style : { width: px, height: px, ...style }}
      {...props}
    >
      {name ? <AvatarFace name={name} /> : null}
      {children}
    </AvatarPrimitive.Root>
  );
});

export const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(function AvatarImage({ className, ...props }, ref) {
  return (
    <AvatarPrimitive.Image
      className={cn('relative aspect-square size-full object-cover', className)}
      data-slot='avatar-image'
      ref={ref}
      {...props}
    />
  );
});

export const AvatarFallback = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(function AvatarFallback({ className, ...props }, ref) {
  return (
    <AvatarPrimitive.Fallback
      className={cn('flex size-full items-center justify-center uppercase', className)}
      data-slot='avatar-fallback'
      ref={ref}
      {...props}
    />
  );
});

export interface AvatarStackProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Show at most this many avatars, then a count of the rest. */
  max?: number;
  /** Sizes every avatar in the stack and the overflow count. */
  size?: AvatarSize;
  /**
   * Names the overflow count for screen readers, like "3 more". Pass a function of the count from
   * client code, or the finished string from a server component, which can't pass functions.
   */
  overflowLabel?: string | ((count: number) => string);
}

/** Overlapping avatars for a team or the people on a task. */
export const AvatarStack = React.forwardRef<HTMLDivElement, AvatarStackProps>(function AvatarStack(
  { className, max = 4, size = 'md', overflowLabel, children, ...props },
  ref
) {
  const items = React.Children.toArray(children);
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;

  return (
    <div
      className={cn('flex items-center', overlaps[size], cutout, className)}
      data-slot='avatar-stack'
      ref={ref}
      {...props}
    >
      <StackSizeContext.Provider value={size}>{shown}</StackSizeContext.Provider>
      {rest > 0 ? (
        <span
          aria-label={typeof overflowLabel === 'function' ? overflowLabel(rest) : overflowLabel}
          className={cn(
            'relative inline-flex shrink-0 items-center justify-center rounded-full bg-surface-inverse font-ui text-fg-on-inverse',
            sizes[size]
          )}
          data-slot='avatar-stack-overflow'
          dir='ltr'
        >
          +{rest}
        </span>
      ) : null}
    </div>
  );
});
