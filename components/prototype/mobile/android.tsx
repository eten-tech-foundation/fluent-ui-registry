'use client';

import {
  BatteryHighIcon,
  CellSignalFullIcon,
  CellSignalSlashIcon,
  WifiHighIcon,
  WifiSlashIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

import { useProto } from '../provider';

/** Android's status bar, with the camera cutout. Connection icons follow `statusBar.onlineKey`. */
export function AndroidStatusBar() {
  const { flow, state, base } = useProto();
  const onlineKey = flow.statusBar?.onlineKey;
  const online = onlineKey ? state[onlineKey] !== false : true;
  const mode = flow.screens[base]?.statusBarMode;
  return (
    <div
      className='relative flex h-8 shrink-0 items-center justify-between bg-bg-default px-6 text-label text-fg-primary tabular-nums'
      data-mode={mode}
      data-slot='android-status-bar'
      dir='ltr'
    >
      <span>9:30</span>
      <span
        aria-hidden
        className='absolute top-1/2 left-1/2 size-3.5 -translate-1/2 rounded-full bg-surface-inverse'
      />
      <span
        className='flex items-center gap-1 [&_svg]:size-4'
        aria-label={online ? 'Online' : 'Offline'}
      >
        {online ? <WifiHighIcon weight='fill' /> : <WifiSlashIcon weight='bold' />}
        {online ? <CellSignalFullIcon weight='fill' /> : <CellSignalSlashIcon weight='bold' />}
        <BatteryHighIcon weight='fill' />
      </span>
    </div>
  );
}

/** Status bar on top, gesture handle below, and the screen between them. */
export function AndroidChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex h-full flex-col bg-bg-default' data-slot='android-chrome'>
      <AndroidStatusBar />
      <div className='relative min-h-0 flex-1 overflow-hidden'>{children}</div>
      <div aria-hidden className='flex h-5 shrink-0 items-center justify-center bg-bg-default'>
        <span className='h-1 w-28 rounded-full bg-fg-primary opacity-70' />
      </div>
    </div>
  );
}

export interface AndroidFrameProps extends React.ComponentPropsWithoutRef<'div'> {
  width: number;
  height: number;
}

/** The phone's bezel around a device-sized screen. */
export const AndroidFrame = React.forwardRef<HTMLDivElement, AndroidFrameProps>(
  function AndroidFrame({ width, height, className, children, style, ...props }, ref) {
    return (
      <div
        className={cn('rounded-[3rem] bg-surface-inverse p-3 shadow-floating', className)}
        data-slot='android-frame'
        ref={ref}
        style={style}
        {...props}
      >
        <div className='overflow-hidden rounded-[2.25rem] bg-bg-default' style={{ width, height }}>
          {children}
        </div>
      </div>
    );
  }
);
