'use client';

import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

import { DocTabs } from './doc-tabs';

const PreviewTabContext = React.createContext('preview');

const tabItems = [
  { value: 'preview', label: 'Preview' },
  { value: 'code', label: 'Code' },
];

/** Preview/Code switch around a demo. Children are a `Preview` and a `Code` block. */
export function ComponentPreview({ children }: { children: React.ReactNode }) {
  const [tab, setTab] = React.useState('preview');
  const [renderKey, setRenderKey] = React.useState(0);

  return (
    <PreviewTabContext.Provider value={tab}>
      <div className='not-prose my-6'>
        <div className='flex items-center justify-between'>
          <DocTabs items={tabItems} value={tab} onValueChange={setTab} />
          <button
            className='cursor-pointer rounded-control p-1.5 text-fg-secondary hover:bg-surface-default hover:text-fg-primary'
            title='Replay preview'
            type='button'
            onClick={() => setRenderKey(key => key + 1)}
          >
            <ArrowCounterClockwiseIcon className='size-4' />
          </button>
        </div>
        <div key={renderKey}>{children}</div>
      </div>
    </PreviewTabContext.Provider>
  );
}

type PreviewDensity = 'compact' | 'default' | 'loose';

const densityPadding: Record<PreviewDensity, string> = {
  compact: 'p-4',
  default: 'p-8',
  loose: 'p-12',
};

export function Preview({
  children,
  className,
  density = 'default',
  mode,
}: {
  children: React.ReactNode;
  className?: string;
  density?: PreviewDensity;
  /** Render the demo in a specific color mode, independent of the docs theme. */
  mode?: 'hardware' | 'canvas' | 'accent';
}) {
  const tab = React.useContext(PreviewTabContext);
  if (tab !== 'preview') return null;

  return (
    <div
      className={cn(
        'mt-2 flex min-h-[200px] items-center justify-center overflow-hidden rounded-card border border-border-subtle bg-bg-default text-fg-primary',
        densityPadding[density],
        className
      )}
      data-mode={mode}
      data-testid='component-preview'
    >
      {children}
    </div>
  );
}

export function Code({ children }: { children: React.ReactNode }) {
  const tab = React.useContext(PreviewTabContext);
  if (tab !== 'code') return null;
  return <div className='mt-2 [&_figure]:my-0'>{children}</div>;
}

/** Vertical stack of labeled groups inside one preview. */
export function PreviewStack({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex w-full flex-col gap-8', className)}>{children}</div>;
}

export function PreviewSection({
  label,
  children,
  className,
}: {
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('flex w-full flex-col gap-3', className)}>
      {label ? <p className='text-overline text-fg-secondary'>{label}</p> : null}
      <div className='flex flex-wrap items-center gap-3'>{children}</div>
    </section>
  );
}
