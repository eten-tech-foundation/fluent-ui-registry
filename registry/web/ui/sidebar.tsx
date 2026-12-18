'use client';

import { SidebarSimpleIcon } from '@phosphor-icons/react';
import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { IconButton, type IconButtonProps } from '@/registry/web/ui/icon-button';
import { Sheet, SheetContent, SheetTitle } from '@/registry/web/ui/sheet';

/** The height of the sidebar header and the app shell's top bar, so their contents line up. */
export const barHeight = 'h-12';

/** Tailwind's lg breakpoint. Below it, the sidebar opens as a drawer. */
const wideQuery = '(min-width: 64rem)';

function subscribeToWidth(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(wideQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function readIsWide() {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia(wideQuery).matches;
}

interface SidebarContextValue {
  /** True at the lg breakpoint and up, where the sidebar sits beside the page. */
  isWide: boolean;
  /** Whether the sidebar is hidden on wide screens. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** Whether the drawer is open on narrow screens. */
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  /** Collapses or expands on wide screens, and opens or closes the drawer on narrow ones. */
  toggle: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

/**
 * Set inside a `Sidebar`, so a trigger knows which of the two places it sits in, and what to call
 * itself when it closes the drawer.
 */
const InSidebarContext = React.createContext<{ closeLabel: string } | null>(null);

interface TriggerRegistry {
  /** How many triggers sit inside the sidebar. The top bar's trigger hides while one is shown. */
  insideCount: number;
  register: () => () => void;
  /** Marks the trigger that should take focus once it appears, after the one that was used hides. */
  queueFocus: (placement: TriggerPlacement) => void;
  /** True once, for the trigger that was queued. */
  claimFocus: (placement: TriggerPlacement) => boolean;
}

type TriggerPlacement = 'inside' | 'outside';

const TriggerRegistryContext = React.createContext<TriggerRegistry | null>(null);

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export function useSidebar(): SidebarContextValue {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error('useSidebar must be used inside SidebarProvider or AppShell.');
  return context;
}

export interface SidebarProviderProps {
  /** Hides the sidebar on wide screens. Pair with `onCollapsedChange` to control it. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  children: React.ReactNode;
}

export function SidebarProvider({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  children,
}: SidebarProviderProps) {
  const isWide = React.useSyncExternalStore(subscribeToWidth, readIsWide, () => true);
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = React.useState(defaultCollapsed);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [wasWide, setWasWide] = React.useState(isWide);
  const collapsed = collapsedProp ?? uncontrolledCollapsed;

  if (wasWide !== isWide) {
    setWasWide(isWide);
    setDrawerOpen(false);
  }

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (collapsedProp === undefined) setUncontrolledCollapsed(next);
      onCollapsedChange?.(next);
    },
    [collapsedProp, onCollapsedChange]
  );

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      isWide,
      collapsed,
      setCollapsed,
      drawerOpen,
      setDrawerOpen,
      toggle: () => (isWide ? setCollapsed(!collapsed) : setDrawerOpen(open => !open)),
    }),
    [isWide, collapsed, setCollapsed, drawerOpen]
  );

  const [insideCount, setInsideCount] = React.useState(0);
  const focusNext = React.useRef<TriggerPlacement | null>(null);
  const register = React.useCallback(() => {
    setInsideCount(count => count + 1);
    return () => setInsideCount(count => count - 1);
  }, []);
  const queueFocus = React.useCallback((placement: TriggerPlacement) => {
    focusNext.current = placement;
  }, []);
  const claimFocus = React.useCallback((placement: TriggerPlacement) => {
    if (focusNext.current !== placement) return false;
    focusNext.current = null;
    return true;
  }, []);
  const registry = React.useMemo(
    () => ({ insideCount, register, queueFocus, claimFocus }),
    [insideCount, register, queueFocus, claimFocus]
  );

  return (
    <SidebarContext.Provider value={value}>
      <TriggerRegistryContext.Provider value={registry}>{children}</TriggerRegistryContext.Provider>
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends Omit<React.ComponentPropsWithoutRef<'aside'>, 'aria-label'> {
  /** Names the sidebar for screen readers, and titles its drawer, like "Navigation". */
  label: string;
  /** Names the drawer's close button, like "Close". */
  closeLabel: string;
}

/**
 * The app's navigation column. It sits beside the page on wide screens and opens as a drawer from
 * the start edge on narrow ones. Set `--sidebar-width` on an ancestor to change its 14rem width.
 */
export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { label, closeLabel, className, children, ...props },
  ref
) {
  const { isWide, collapsed, drawerOpen, setDrawerOpen } = useSidebar();
  const registry = React.useContext(TriggerRegistryContext);
  const inSidebar = React.useMemo(() => ({ closeLabel }), [closeLabel]);

  if (!isWide) {
    // A trigger in the header closes the drawer, so the sheet's own close button only shows without one.
    const closeProps =
      (registry?.insideCount ?? 0) > 0 ? ({ showClose: false } as const) : { closeLabel };
    return (
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          aria-describedby={undefined}
          className='w-[var(--sidebar-width,14rem)] max-w-[85vw] bg-surface-default'
          side='start'
          {...closeProps}
        >
          <SheetTitle className='sr-only'>{label}</SheetTitle>
          <div className={cn('flex h-full flex-col', className)} data-slot='sidebar'>
            <InSidebarContext.Provider value={inSidebar}>{children}</InSidebarContext.Provider>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Visibility only transitions on the way out, so the sidebar can take focus the moment it opens.
  return (
    <aside
      aria-label={label}
      className={cn(
        'flex h-full w-[var(--sidebar-width,14rem)] shrink-0 overflow-hidden border-e border-border-subtle bg-surface-default text-fg-primary transition-[width] duration-release ease-standard data-[state=collapsed]:invisible data-[state=collapsed]:w-0 data-[state=collapsed]:transition-[width,visibility]',
        className
      )}
      data-slot='sidebar'
      data-state={collapsed ? 'collapsed' : 'expanded'}
      ref={ref}
      {...props}
    >
      <div className='flex h-full w-[var(--sidebar-width,14rem)] shrink-0 flex-col'>
        <InSidebarContext.Provider value={inSidebar}>{children}</InSidebarContext.Provider>
      </div>
    </aside>
  );
});

/** The top of the sidebar, for the product mark or the current project. */
export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(function SidebarHeader({ className, ...props }, ref) {
  return (
    <div
      className={cn('flex shrink-0 items-center gap-2 px-6', barHeight, className)}
      data-slot='sidebar-header'
      ref={ref}
      {...props}
    />
  );
});

/** The scrolling middle of the sidebar, holding groups of navigation. */
export const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(function SidebarContent({ className, ...props }, ref) {
  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3.5 pt-4 pb-4',
        className
      )}
      data-slot='sidebar-content'
      ref={ref}
      {...props}
    />
  );
});

/** The bottom of the sidebar, for the signed-in person or a help link. */
export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(function SidebarFooter({ className, ...props }, ref) {
  return (
    <div
      className={cn('flex shrink-0 flex-col gap-2 px-3.5 pt-3 pb-5', className)}
      data-slot='sidebar-footer'
      ref={ref}
      {...props}
    />
  );
});

export const SidebarGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  function SidebarGroup({ className, ...props }, ref) {
    return (
      <div
        className={cn('flex flex-col gap-1', className)}
        data-slot='sidebar-group'
        ref={ref}
        {...props}
      />
    );
  }
);

export const SidebarGroupLabel = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function SidebarGroupLabel({ className, ...props }, ref) {
  return (
    <p
      className={cn('px-3 pb-1 text-overline text-fg-secondary', className)}
      data-slot='sidebar-group-label'
      ref={ref}
      {...props}
    />
  );
});

/** A list of links. Pass a translated `aria-label` when the sidebar holds more than one. */
export const SidebarNav = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'nav'>>(
  function SidebarNav({ className, children, ...props }, ref) {
    return (
      <nav data-slot='sidebar-nav' ref={ref} {...props}>
        <ul className={cn('flex flex-col gap-0.5', className)}>{children}</ul>
      </nav>
    );
  }
);

export interface SidebarNavItemProps extends React.ComponentPropsWithoutRef<'a'> {
  /** Marks the current page. Router links that set `aria-current` themselves don't need it. */
  active?: boolean;
  /** Render your router's link with item styles. */
  asChild?: boolean;
}

/** One link in a `SidebarNav`. Choosing it closes the drawer on narrow screens. */
export const SidebarNavItem = React.forwardRef<HTMLAnchorElement, SidebarNavItemProps>(
  function SidebarNavItem({ active, asChild = false, className, onClick, ...props }, ref) {
    const { isWide, setDrawerOpen } = useSidebar();
    const Comp = asChild ? Slot.Root : 'a';
    return (
      <li className='flex' data-slot='sidebar-nav-item'>
        <Comp
          aria-current={active ? 'page' : undefined}
          className={cn(
            'flex h-8 flex-1 cursor-pointer items-center gap-2.5 rounded-box px-3 text-body-sm text-fg-secondary transition-colors duration-release ease-standard outline-none select-none hover:bg-surface-sunken/60 hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink aria-[current=page]:bg-surface-sunken aria-[current=page]:font-semibold aria-[current=page]:text-fg-primary [&_svg]:size-4 [&_svg]:shrink-0',
            className
          )}
          ref={ref}
          onClick={event => {
            onClick?.(event);
            if (!isWide && !event.defaultPrevented) setDrawerOpen(false);
          }}
          {...props}
        />
      </li>
    );
  }
);

/**
 * Links nested under the item before it, like a project's milestones. Put it inside a
 * `SidebarNav`, right after its parent item; it draws a guide line and indents its items.
 */
export const SidebarNavSub = React.forwardRef<
  HTMLUListElement,
  React.ComponentPropsWithoutRef<'ul'>
>(function SidebarNavSub({ className, ...props }, ref) {
  return (
    <li className='flex' data-slot='sidebar-nav-sub'>
      <ul
        className={cn(
          'ms-5 flex flex-1 flex-col gap-0.5 border-s border-border-subtle ps-2 [&_[data-slot=sidebar-nav-item]>*]:h-7',
          className
        )}
        ref={ref}
        {...props}
      />
    </li>
  );
});

/** A count at the end of a nav item, like items waiting for review. */
export const SidebarNavCount = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'>
>(function SidebarNavCount({ className, ...props }, ref) {
  return (
    <span
      className={cn('ms-auto text-label text-tone-ink tabular-nums', className)}
      data-slot='sidebar-nav-count'
      ref={ref}
      {...props}
    />
  );
});

export type SidebarTriggerProps = Omit<IconButtonProps, 'children'>;

/**
 * Shows and hides the sidebar on wide screens, and opens the drawer on narrow ones.
 *
 * Put one in the top bar. You can also put one in `SidebarHeader`: on wide screens it collapses the
 * open sidebar, and the top bar's trigger only appears once the sidebar is collapsed. Focus moves
 * to whichever trigger is left showing. In the drawer, the header's trigger closes it, named by the
 * sidebar's `closeLabel`.
 */
export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  function SidebarTrigger({ label, onClick, ...props }, forwardedRef) {
    const sidebar = React.useContext(InSidebarContext);
    const inside = sidebar !== null;
    const registry = React.useContext(TriggerRegistryContext);
    const { isWide, collapsed, drawerOpen, toggle } = useSidebar();
    const ownRef = React.useRef<HTMLButtonElement | null>(null);
    const placement: TriggerPlacement = inside ? 'inside' : 'outside';
    const register = registry?.register;
    const claimFocus = registry?.claimFocus;

    useIsomorphicLayoutEffect(() => (inside ? register?.() : undefined), [inside, register]);

    const hidden = !inside && isWide && !collapsed && (registry?.insideCount ?? 0) > 0;

    useIsomorphicLayoutEffect(() => {
      if (!hidden && claimFocus?.(placement)) ownRef.current?.focus();
    }, [hidden, collapsed, placement, claimFocus]);

    if (hidden) return null;

    return (
      <IconButton
        aria-expanded={isWide ? !collapsed : drawerOpen}
        data-placement={inside ? 'sidebar' : 'top-bar'}
        data-slot='sidebar-trigger'
        label={sidebar && !isWide ? sidebar.closeLabel : label}
        ref={node => {
          ownRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        size='sm'
        onClick={event => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (isWide && registry && registry.insideCount > 0) {
            registry.queueFocus(inside ? 'outside' : 'inside');
          }
          toggle();
        }}
        {...props}
      >
        <SidebarSimpleIcon className='rtl:-scale-x-100' />
      </IconButton>
    );
  }
);
