'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { barHeight, SidebarProvider, type SidebarProviderProps } from '@/registry/web/ui/sidebar';

export interface AppShellProps
  extends React.ComponentPropsWithoutRef<'div'>, Omit<SidebarProviderProps, 'children'> {}

/**
 * The frame of an app screen: a `Sidebar` beside an `AppShellBody` that holds the top bar and the
 * page. It fills the viewport, and only the page scrolls. Give it a fixed height to embed it.
 */
export const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  { collapsed, defaultCollapsed, onCollapsedChange, className, ...props },
  ref
) {
  return (
    <SidebarProvider
      collapsed={collapsed}
      defaultCollapsed={defaultCollapsed}
      onCollapsedChange={onCollapsedChange}
    >
      <div
        className={cn('flex h-svh overflow-hidden bg-bg-default text-fg-primary', className)}
        data-slot='app-shell'
        ref={ref}
        {...props}
      />
    </SidebarProvider>
  );
});

/** The column beside the sidebar. */
export const AppShellBody = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function AppShellBody({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex min-w-0 flex-1 flex-col', className)}
        data-slot='app-shell-body'
        ref={ref}
        {...props}
      />
    );
  }
);

/** The top bar, for the sidebar trigger, breadcrumbs, and page-wide actions. */
export const AppShellHeader = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<'header'>
>(function AppShellHeader({ className, ...props }, ref) {
  return (
    <header
      className={cn(
        'flex shrink-0 items-center gap-3 border-b border-border-subtle px-4 lg:px-6',
        barHeight,
        className
      )}
      data-slot='app-shell-header'
      ref={ref}
      {...props}
    />
  );
});

/** The page. It scrolls on its own, so the top bar and sidebar stay put. */
export const AppShellMain = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'main'>>(
  function AppShellMain({ className, ...props }, ref) {
    return (
      <main
        className={cn('min-h-0 flex-1 overflow-y-auto', className)}
        data-slot='app-shell-main'
        ref={ref}
        {...props}
      />
    );
  }
);
