'use client';

import { Tabs as TabsPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

type TabsVariant = 'underline' | 'segmented';

const TabsVariantContext = React.createContext<TabsVariant>('underline');

export const Tabs = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> & { variant?: TabsVariant }
>(function Tabs({ variant = 'underline', className, ...props }, ref) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.Root
        className={cn('flex flex-col gap-4', className)}
        data-slot='tabs'
        data-variant={variant}
        ref={ref}
        {...props}
      />
    </TabsVariantContext.Provider>
  );
});

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(function TabsList({ className, ...props }, ref) {
  const variant = React.useContext(TabsVariantContext);
  return (
    <TabsPrimitive.List
      className={cn(
        variant === 'underline'
          ? 'flex items-center gap-6 border-b border-border-subtle'
          : 'inline-flex w-fit items-center gap-0.5 rounded-control bg-surface-default p-0.5 shadow-inset',
        className
      )}
      data-slot='tabs-list'
      ref={ref}
      {...props}
    />
  );
});

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(function TabsTrigger({ className, ...props }, ref) {
  const variant = React.useContext(TabsVariantContext);
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex cursor-pointer items-center gap-2 text-label whitespace-nowrap text-fg-secondary transition-colors duration-release ease-standard outline-none hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink disabled:pointer-events-none disabled:opacity-(--opacity-disabled) data-[state=active]:text-fg-primary [&_svg]:size-4',
        variant === 'underline'
          ? 'relative -mb-px h-10 border-b-2 border-transparent data-[state=active]:border-fg-primary'
          : 'h-8 rounded-control px-3.5 data-[state=active]:bg-surface-highlight data-[state=active]:shadow-raised',
        className
      )}
      data-slot='tabs-trigger'
      ref={ref}
      {...props}
    />
  );
});

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(function TabsContent({ className, ...props }, ref) {
  return (
    <TabsPrimitive.Content
      className={cn('outline-none', className)}
      data-slot='tabs-content'
      ref={ref}
      {...props}
    />
  );
});
