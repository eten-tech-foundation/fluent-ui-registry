'use client';

import { Avatar as AvatarPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

const sizes = {
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-[12px]',
  lg: 'size-10 text-[14px]',
} as const;

/** How far each avatar tucks under the last, and the cutout that leaves a 2px gap around it. */
const overlaps = {
  sm: '-space-x-1 [--cut-at:8px] [--cut-r:14px]',
  md: '-space-x-2 [--cut-at:8px] [--cut-r:18px]',
  lg: '-space-x-2.5 [--cut-at:10px] [--cut-r:22px]',
} as const;

/**
 * Each avatar but the last is masked where the next one overlaps, so the gap shows whatever the
 * stack sits on instead of a ring painted in one surface color.
 */
const cutout =
  '[&>*:not(:last-child)]:[mask-image:radial-gradient(circle_at_calc(100%_+_var(--cut-at))_50%,transparent_var(--cut-r),#000_calc(var(--cut-r)_+_0.5px))] rtl:[&>*:not(:last-child)]:[mask-image:radial-gradient(circle_at_calc(0%_-_var(--cut-at))_50%,transparent_var(--cut-r),#000_calc(var(--cut-r)_+_0.5px))]';

type AvatarSize = keyof typeof sizes;

const StackSizeContext = React.createContext<AvatarSize | null>(null);

export interface AvatarProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  /** Defaults to the enclosing AvatarStack's size, or `md`. */
  size?: AvatarSize;
}

export const Avatar = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(function Avatar({ className, size: sizeProp, ...props }, ref) {
  const stackSize = React.useContext(StackSizeContext);
  const size = sizeProp ?? stackSize ?? 'md';
  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full bg-surface-inverse font-ui text-fg-on-inverse select-none',
        sizes[size],
        className
      )}
      data-size={size}
      data-slot='avatar'
      ref={ref}
      {...props}
    />
  );
});

export const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(function AvatarImage({ className, ...props }, ref) {
  return (
    <AvatarPrimitive.Image
      className={cn('aspect-square size-full object-cover', className)}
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
