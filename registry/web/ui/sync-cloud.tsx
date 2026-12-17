'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/** Fluent Mobile's cloud, open at the bottom where its glyph sits. */
const cloud = 'M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327';

/**
 * The same cloud cut into four equal lengths, so syncing fills it the way the spinner fills its
 * ring.
 */
const segments = [
  'M5.516 16.07A7 7 0 0 1 2.115 8.747',
  'M2.578 7.219A7 7 0 0 1 9.472 3.015',
  'M11.042 3.303A7 7 0 0 1 15.71 8L17.419 8',
  'M18.99 8.254A4.5 4.5 0 0 1 21.001 15.327',
] as const;

const up = 'M13 20.5v-7M10 16.5l3-3 3 3';
const down = 'M13 13.5v7M10 17.5l3 3 3-3';
const check = 'M9 18l2.5 2.5L17 15';

/** The status glyphs, small enough to sit on a badge in the cloud's open bottom. */
const badgeUp = 'M13 20v-5M10.75 17.25 13 15l2.25 2.25';
const badgeDown = 'M13 15v5M10.75 17.75 13 20l2.25-2.25';
const badgeCheck = 'M10.5 17.5l1.75 1.75L15.5 16';

/** The spinner's step: an eighth of the 1.6s fill, so the cloud keeps the spinner's beat. */
const STEP = 200;

export type SyncCloudStatus =
  | 'checking'
  | 'synced'
  | 'syncing'
  | 'pending'
  | 'updates'
  | 'failed'
  | 'offline'
  | 'offline-pending';

export type SyncCloudDirection = 'up' | 'down' | 'both';

export interface SyncCloudProps extends Omit<React.ComponentPropsWithoutRef<'svg'>, 'children'> {
  /**
   * `synced` once everything is up and down. `syncing` while work moves. `pending` when work waits
   * to upload, `updates` when updates wait to download, `failed` when an upload failed. `offline`
   * with nothing waiting, `offline-pending` with work only on this device. `checking` before the
   * app knows whether it's online.
   */
  status: SyncCloudStatus;
  /** Which way work moves while syncing. */
  direction?: SyncCloudDirection;
  /**
   * The status read to screen readers. Leave it out inside a button that's labeled with the status,
   * and the cloud is hidden from screen readers.
   */
  label?: string;
}

/**
 * The header cloud: whether this device's work is synced. While syncing, its outline fills in four
 * segments on the spinner's beat and the arrows lift the way the loader's blades do; when syncing
 * ends, it settles and the check draws in on a green badge. Under reduced motion the cloud stays
 * whole and fades slowly instead.
 */
export const SyncCloud = React.forwardRef<SVGSVGElement, SyncCloudProps>(function SyncCloud(
  { status, direction = 'both', label, className, ...props },
  ref
) {
  const [shown, setShown] = React.useState(status);
  const [changed, setChanged] = React.useState(false);
  if (status !== shown) {
    setShown(status);
    setChanged(true);
  }
  const knockout = React.useId();
  const syncing = status === 'syncing';
  const offline = status === 'offline' || status === 'offline-pending';

  /*
   * A status sits on its tone's solid with the on-solid glyph, the pair a Badge uses. A thin stroke
   * can't hold amber: dark enough to read on bone, it turns brown.
   */
  const badge = (tone: 'success' | 'warning' | 'danger', d: string, draw = false) => (
    <g data-tone={tone}>
      <circle className='fill-tone' cx={13} cy={17.5} r={5.5} stroke='none' />
      <path
        className={cn(
          'stroke-tone-fg',
          draw && changed && 'animate-sync-check motion-reduce:animate-none'
        )}
        d={d}
        pathLength={draw ? 1 : undefined}
        strokeDasharray={draw ? '1 2' : undefined}
        strokeWidth={1.75}
      />
    </g>
  );

  let body: React.ReactNode;
  if (syncing) {
    const arrows =
      direction === 'both'
        ? [
            { d: 'M10.5 20.5v-7M8.5 15.5l2-2 2 2', reverse: false },
            { d: 'M15.5 13.5v7M13.5 18.5l2 2 2-2', reverse: true },
          ]
        : [{ d: direction === 'up' ? up : down, reverse: direction === 'down' }];
    body = (
      <>
        <g opacity={0.32} strokeLinecap='butt'>
          {segments.map(d => (
            <path key={d} d={d} />
          ))}
        </g>
        {segments.map((d, i) => (
          <path
            key={d}
            className='animate-loader-fill motion-reduce:animate-none'
            d={d}
            pathLength={1}
            strokeDasharray='1 2'
            strokeLinecap='butt'
            style={{ animationDelay: `${i * STEP}ms` }}
          />
        ))}
        <g className='text-tone-ink'>
          {arrows.map(arrow => (
            <path
              key={arrow.d}
              className='animate-sync-lift motion-reduce:animate-none'
              d={arrow.d}
              style={{ animationDirection: arrow.reverse ? 'reverse' : undefined }}
            />
          ))}
        </g>
      </>
    );
  } else {
    const glyphs: Record<Exclude<SyncCloudStatus, 'syncing'>, React.ReactNode> = {
      checking: null,
      synced: badge('success', badgeCheck, true),
      pending: badge('warning', badgeUp),
      updates: badge('warning', badgeDown),
      failed: badge('danger', badgeUp),
      offline: <path d={check} />,
      'offline-pending': <path d='M3 3l18 18' />,
    };
    body = (
      <>
        {status === 'offline-pending' && (
          <mask id={knockout}>
            <rect fill='white' height='24' width='24' />
            <path d='M3 3l18 18' stroke='black' strokeWidth={6} />
          </mask>
        )}
        <path d={cloud} mask={status === 'offline-pending' ? `url(#${knockout})` : undefined} />
        {glyphs[status]}
      </>
    );
  }

  return (
    <svg
      key={status}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        'size-6 shrink-0 [--loader-lift:2.5px]',
        offline && 'text-fg-secondary',
        changed && 'animate-pop-in',
        syncing && 'motion-reduce:animate-loader-calm!',
        className
      )}
      data-slot='sync-cloud'
      data-status={status}
      fill='none'
      ref={ref}
      role={label ? 'img' : undefined}
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      viewBox='0 0 24 24'
      {...props}
    >
      {body}
    </svg>
  );
});
