'use client';

import { XIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Sheet, SheetContent, SheetTitle } from '@/registry/web/ui/sheet';
import {
  barHeight,
  SidebarProvider,
  type SidebarProviderProps,
  useSidebar,
} from '@/registry/web/ui/sidebar';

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

/** The column beside the sidebar: the top bar across it, then the page and an optional aside. */
export const AppShellBody = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function AppShellBody({ className, ...props }, ref) {
    return (
      <div
        className={cn(
          'grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)]',
          className
        )}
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
        'col-span-full row-start-1 flex shrink-0 items-center gap-3 border-b border-border-subtle px-4 lg:px-6',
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
        className={cn('col-start-1 row-start-2 min-h-0 overflow-y-auto', className)}
        data-slot='app-shell-main'
        ref={ref}
        {...props}
      />
    );
  }
);

export interface AppShellAsideProps extends Omit<
  React.ComponentPropsWithoutRef<'aside'>,
  'aria-label'
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Names the aside for screen readers and heads it, like "Selected passage". */
  label: string;
  /** Names the close button, like "Close". */
  closeLabel: string;
}

/**
 * A panel at the end of the page for whatever is selected, like a passage. On wide screens it
 * pushes the page over instead of covering it, so the page stays usable and picking something else
 * just updates the panel. On narrow screens it opens as a sheet. Put it in `AppShellBody`, after
 * `AppShellMain`, and set `--aside-width` on an ancestor to change its 22rem width.
 */
export const AppShellAside = React.forwardRef<HTMLElement, AppShellAsideProps>(
  function AppShellAside(
    { open, onOpenChange, label, closeLabel, className, children, onKeyDown, ...props },
    ref
  ) {
    const { isWide } = useSidebar();

    const header = (
      <div className='flex shrink-0 items-center gap-2 ps-5 pe-3 pt-3'>
        <span
          aria-hidden={!isWide}
          className='min-w-0 flex-1 truncate text-overline text-fg-secondary'
        >
          {label}
        </span>
        <IconButton
          label={closeLabel}
          size='sm'
          tooltip={false}
          onClick={() => onOpenChange(false)}
        >
          <XIcon />
        </IconButton>
      </div>
    );
    const body = (
      <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-2 pb-5 *:shrink-0'>
        {children}
      </div>
    );

    if (!isWide) {
      return (
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent aria-describedby={undefined} showClose={false}>
            <SheetTitle className='sr-only'>{label}</SheetTitle>
            <div className={cn('flex h-full flex-col', className)} data-slot='app-shell-aside'>
              {header}
              {body}
            </div>
          </SheetContent>
        </Sheet>
      );
    }

    // Visibility only transitions on the way out, so the panel's contents can take focus at once.
    // It only clips while closed so the open panel's shadow can fall over the page; AppShell clips
    // the slide.
    return (
      <aside
        aria-label={label}
        className={cn(
          'col-start-2 row-start-2 min-h-0 w-[var(--aside-width,22rem)] overflow-hidden transition-[width] duration-release ease-standard data-[state=closed]:invisible data-[state=closed]:w-0 data-[state=closed]:transition-[width,visibility] data-[state=open]:overflow-visible',
          className
        )}
        data-slot='app-shell-aside'
        data-state={open ? 'open' : 'closed'}
        ref={ref}
        onKeyDown={event => {
          onKeyDown?.(event);
          if (event.key === 'Escape' && !event.defaultPrevented) onOpenChange(false);
        }}
        {...props}
      >
        <div className='h-full w-[var(--aside-width,22rem)] py-3 pe-3'>
          <div className='flex h-full flex-col overflow-hidden rounded-panel border border-border-subtle bg-surface-raised shadow-floating'>
            {header}
            {body}
          </div>
        </div>
      </aside>
    );
  }
);
