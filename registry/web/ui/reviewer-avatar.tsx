'use client';

/*
 * Reviewer faces port the "beam" variant of Boring Avatars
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

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

const BOX = 36;
const MIN_OFFSET = BOX / 4;
const BASE_SIZE = 48;
const RING = 2;

/**
 * Mobile's six reviewer hues, in turn order. The ink is whichever of the two reads better on the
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
export function beamFace(name: string, turn?: number) {
  const n = nameHash(name);
  const { color, ink } = hues[(turn ?? n) % hues.length];
  const preX = unit(n, 10, 1);
  const preY = unit(n, 10, 2);
  const [x, y] = offCenter(preX < 5 ? preX + BOX / 9 : preX, preY < 5 ? preY + BOX / 9 : preY);
  return {
    face: color,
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
 * The reviewers in a session, in turn order. Inside it, a reviewer's hue comes from their turn, so
 * up to six people never share one. Outside it, or for anyone not in it, from their name.
 */
export const ReviewerTurnOrder = React.createContext<readonly string[]>([]);

export interface ReviewerAvatarProps extends React.ComponentPropsWithoutRef<'span'> {
  name: string;
  /** In px. Mobile uses 28 on markers and in the text gutter, 32 on Pass, 44 in the caption, and 132 for the handover. */
  size?: number;
  /**
   * `gap` rings it in the page color, for avatars that overlap or sit on a marker. `selected` and
   * `recording` add an ink or comment-amber ring outside that.
   */
  ring?: 'none' | 'gap' | 'selected' | 'recording';
  /** Names the face for screen readers. Leave it out when a row or marker around it already names the person. */
  label?: string;
}

/** A generated face for a reviewer, as in Fluent Mobile's Range Review. */
export const ReviewerAvatar = React.forwardRef<HTMLSpanElement, ReviewerAvatarProps>(
  function ReviewerAvatar(
    { name, size = BASE_SIZE, ring = 'none', label, className, style, ...props },
    ref
  ) {
    const turn = React.useContext(ReviewerTurnOrder).indexOf(name);
    const f = beamFace(name, turn < 0 ? undefined : turn);
    const clipId = `face-${React.useId().replace(/[^\w-]/g, '')}`;
    const scale = size / BASE_SIZE;
    const gap = ring === 'none' ? 0 : RING * scale;
    const outer = ring === 'selected' || ring === 'recording' ? RING * scale : 0;
    const outerColor = ring === 'recording' ? 'var(--sys-accent-comment)' : 'var(--sys-fg-primary)';
    const center = BOX / 2;
    return (
      <span
        aria-hidden={label ? undefined : true}
        aria-label={label}
        className={cn('inline-flex shrink-0 rounded-full', className)}
        data-ring={ring}
        data-slot='reviewer-avatar'
        ref={ref}
        role={label ? 'img' : undefined}
        style={{
          width: size,
          height: size,
          boxShadow:
            gap > 0
              ? `0 0 0 ${gap}px var(--sys-bg-default)${outer > 0 ? `, 0 0 0 ${gap + outer}px ${outerColor}` : ''}`
              : undefined,
          ...style,
        }}
        {...props}
      >
        <svg className='size-full' viewBox={`0 0 ${BOX} ${BOX}`}>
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
      </span>
    );
  }
);
