'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

interface DocTabsProps {
  value: string;
  onValueChange: (value: string) => void;
  items: { value: string; label: string }[];
  className?: string;
}

/** The small segmented switch above previews and install blocks. */
export function DocTabs({ value, onValueChange, items, className }: DocTabsProps) {
  return (
    <div
      className={cn('inline-flex gap-0.5 rounded-control bg-surface-default p-0.5', className)}
      role='tablist'
    >
      {items.map(item => (
        <button
          key={item.value}
          aria-selected={value === item.value}
          className='h-7 cursor-pointer rounded-control px-3 text-[13px] font-semibold text-fg-secondary transition-colors duration-release hover:text-fg-primary aria-selected:bg-surface-highlight aria-selected:text-fg-primary aria-selected:shadow-soft'
          role='tab'
          type='button'
          onClick={() => onValueChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
