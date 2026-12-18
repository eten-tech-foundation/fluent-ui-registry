'use client';

import {
  ArrowLeftIcon,
  CaretRightIcon,
  CheckIcon,
  CloudCheckIcon,
  CloudSlashIcon,
  type Icon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { Avatar as FaceAvatar } from '@/registry/web/ui/avatar';
import { IconButton } from '@/registry/web/ui/icon-button';

import { useProto } from '../provider';

import './next-type.css';

/*
 * Fluent Mobile's Next screens, drawn with the registry kit: the phone type scale, the header of
 * round buttons, the sync cloud, the 48pt avatar and the list row. Sizes follow fluent-mobile
 * origin/main (src/components/ui/*).
 */

export interface NextScreenProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The header row. Gets a stroke along its bottom once the content scrolls under it. */
  header?: React.ReactNode;
  /** Docked over the bottom of the content, like the passage page's Resources card. */
  dock?: React.ReactNode;
}

/** A Next screen: the header row, then content that scrolls under it. */
export function NextScreen({ header, dock, className, children, ...props }: NextScreenProps) {
  const [scrolled, setScrolled] = React.useState(false);
  return (
    <div
      className='relative flex h-full flex-col bg-bg-default text-fg-primary'
      data-skin='next'
      data-slot='next-screen'
    >
      {header ? (
        <div className='relative shrink-0'>
          {header}
          <span
            aria-hidden
            className={cn(
              'absolute inset-x-0 bottom-0 h-px bg-shadow-edge transition-opacity duration-release ease-standard',
              scrolled ? 'opacity-100' : 'opacity-0'
            )}
          />
        </div>
      ) : null}
      <div
        className={cn('min-h-0 flex-1 overflow-y-auto pb-6', className)}
        onScroll={event => setScrolled(event.currentTarget.scrollTop > 0)}
        {...props}
      >
        {children}
      </div>
      {dock}
    </div>
  );
}

/** Next's header row: round buttons at either end, 20 in from the sides. */
export function NextHeader({ className, ...props }: React.ComponentPropsWithoutRef<'header'>) {
  return (
    <header
      className={cn('flex items-center justify-between gap-3 px-5 py-3', className)}
      data-slot='next-header'
      {...props}
    />
  );
}

/**
 * Back, as a 48pt round button. On mobile the screen decides, not the job (Elevation, On mobile):
 * tactile on a light page, flat on the dark passage hero.
 */
export function BackButton({ variant = 'tactile' }: { variant?: 'tactile' | 'flat' }) {
  const { back } = useProto();
  return (
    <IconButton label='Back' size='xl' variant={variant} onClick={back}>
      <ArrowLeftIcon className='rtl:-scale-x-100' />
    </IconButton>
  );
}

/** True unless the flow's online knob is off. */
export function useOnline() {
  const { flow, state } = useProto();
  const key = flow.statusBar?.onlineKey;
  return key ? state[key] !== false : true;
}

/**
 * The header cloud: CloudCheck while online and synced, CloudSlash offline. The app's other states
 * (uploading, failed, updates available) aren't in these flows.
 */
export function SyncCloud({ variant = 'tactile' }: { variant?: 'tactile' | 'flat' }) {
  const online = useOnline();
  return (
    <IconButton
      label={online ? 'Online · all synced' : 'Offline · nothing pending'}
      size='xl'
      variant={variant}
    >
      {online ? <CloudCheckIcon /> : <CloudSlashIcon />}
    </IconButton>
  );
}

export interface AvatarButtonProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'aria-label'
> {
  /** The account's name, drawn as its generated face. */
  name: string;
  label: string;
}

/** The 48pt avatar: the account's face. Also the smallest touch target. */
export const AvatarButton = React.forwardRef<HTMLButtonElement, AvatarButtonProps>(
  function AvatarButton({ name, label, className, ...props }, ref) {
    return (
      <button
        aria-label={label}
        className={cn(
          'grid size-12 shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default active:opacity-70',
          className
        )}
        ref={ref}
        type='button'
        {...props}
      >
        <FaceAvatar name={name} size='xl' />
      </button>
    );
  }
);

/** The account's face inside a row that speaks for it. */
export function Avatar({ name }: { name: string }) {
  return <FaceAvatar name={name} size='xl' />;
}

export interface ListRowProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'title'> {
  title: string;
  subtitle?: string;
  /** A 24pt icon in fg/secondary. */
  icon?: Icon;
  /** Something larger at the start, like an account's avatar. */
  leading?: React.ReactNode;
  /** `chevron` for a row that opens a page, or a node like the active account's check. */
  trailing?: 'chevron' | React.ReactNode;
}

/** Fluent Mobile's list row: 64 tall, radius 24, a body title and a label line under it. */
export const ListRow = React.forwardRef<HTMLButtonElement, ListRowProps>(function ListRow(
  { title, subtitle, icon: RowIcon, leading, trailing, className, ...props },
  ref
) {
  return (
    <button
      className={cn(
        'flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-[24px] px-4 py-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink active:bg-surface-default disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)',
        className
      )}
      data-slot='list-row'
      ref={ref}
      type='button'
      {...props}
    >
      {leading}
      {RowIcon ? <RowIcon className='size-6 shrink-0 text-fg-secondary' /> : null}
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='truncate text-body text-fg-primary'>{title}</span>
        {subtitle ? (
          <span className='truncate text-label text-fg-secondary'>{subtitle}</span>
        ) : null}
      </span>
      {trailing === 'chevron' ? (
        <CaretRightIcon className='size-6 shrink-0 text-fg-inactive rtl:-scale-x-100' />
      ) : (
        trailing
      )}
    </button>
  );
});

/** The active account's check. */
export function RowCheck() {
  return <CheckIcon className='size-6 shrink-0 text-accent-primary' />;
}

/**
 * A cover's status badge, after CoverStatusBadge: a ring that fills with what's recorded, and a
 * check once it's all done. Goes in a cover's `badge` slot, which draws the plate.
 */
export function CoverRing({ value }: { value: number }) {
  const clamped = Math.min(1, Math.max(0, value));
  if (clamped >= 1) return <CheckIcon aria-hidden weight='bold' />;
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden className='-rotate-90' viewBox='0 0 24 24'>
      <circle
        className='fill-none stroke-current opacity-30'
        cx={12}
        cy={12}
        r={r}
        strokeWidth={3}
      />
      {clamped > 0 ? (
        <circle
          className='fill-none stroke-current'
          cx={12}
          cy={12}
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          strokeLinecap='round'
          strokeWidth={3}
        />
      ) : null}
    </svg>
  );
}
