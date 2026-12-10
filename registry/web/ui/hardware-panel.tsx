'use client';

import { HeadphonesIcon, UserSoundIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { KeyDeck } from '@/registry/web/ui/key';
import { Switch } from '@/registry/web/ui/switch';

const GRILL_ROWS = [6, 7, 6];

export interface HardwarePanelProps extends React.ComponentPropsWithoutRef<'div'> {
  /** The Mode toggle: off is Listen, on is Record. */
  recordMode: boolean;
  onRecordModeChange: (recordMode: boolean) => void;
  /** Locks the mode, like for the whole take while recording. */
  modeLocked?: boolean;
  /** The Mode toggle's name for screen readers. */
  modeLabel?: string;
}

/**
 * The player's bottom panel, as on Fluent Mobile: a deck of `Key`s for the mode, then the Mode
 * toggle between Listen and Record and the speaker grill. Pass the keys for the current mode. It
 * pins itself to hardware and pads under the controls for the phone's gesture bar.
 */
export const HardwarePanel = React.forwardRef<HTMLDivElement, HardwarePanelProps>(
  function HardwarePanel(
    {
      recordMode,
      onRecordModeChange,
      modeLocked = false,
      modeLabel = 'Record mode',
      className,
      children,
      ...props
    },
    ref
  ) {
    return (
      <div
        className={cn('bg-bg-default pb-[env(safe-area-inset-bottom)]', className)}
        data-mode='hardware'
        data-slot='hardware-panel'
        ref={ref}
        {...props}
      >
        <KeyDeck>{children}</KeyDeck>
        <div className='flex h-20 items-center justify-between gap-3 px-6'>
          <div className='flex shrink-0 items-center gap-3 text-fg-secondary [&>svg]:size-5'>
            <HeadphonesIcon aria-hidden />
            <Switch
              aria-label={modeLabel}
              checked={recordMode}
              disabled={modeLocked}
              onCheckedChange={onRecordModeChange}
              variant='hardware'
            />
            <UserSoundIcon aria-hidden />
          </div>
          {/* The grill gives way on narrow screens so the toggle never leaves the panel. */}
          <div className='flex min-w-0 shrink justify-end overflow-hidden'>
            <SpeakerGrill />
          </div>
        </div>
      </div>
    );
  }
);

/** Decorative: sunken holes in rows of 6, 7, and 6, the same dark as the key deck. */
export const SpeakerGrill = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function SpeakerGrill({ className, ...props }, ref) {
    return (
      <div
        aria-hidden
        className={cn('flex flex-col items-center gap-1', className)}
        data-slot='speaker-grill'
        ref={ref}
        {...props}
      >
        {GRILL_ROWS.map((holes, row) => (
          <div key={row} className='flex gap-2'>
            {Array.from({ length: holes }, (_, i) => (
              <span key={i} className='size-[9px] rounded-full bg-surface-inverse shadow-inset' />
            ))}
          </div>
        ))}
      </div>
    );
  }
);
