'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/registry/web/lib/cn';

type ColorMode = 'hardware' | 'canvas' | 'accent';

const PortalContainerContext = React.createContext<HTMLElement | null>(null);

/** The element overlays portal into, so menus and dialogs stay inside the Fluent scope. */
export function usePortalContainer(): HTMLElement | undefined {
  return React.useContext(PortalContainerContext) ?? undefined;
}

export function PortalContainerProvider({
  container,
  children,
}: {
  container: HTMLElement | null;
  children: React.ReactNode;
}) {
  return (
    <PortalContainerContext.Provider value={container}>{children}</PortalContainerContext.Provider>
  );
}

interface FluentScopeProps extends React.ComponentProps<'div'> {
  /** Value for `data-theme`. Stack a retune after the base: `"fluent partner"`. */
  theme?: string;
}

/**
 * Turns on the Fluent theme for a subtree. Put it around a whole screen, never on `<html>` in an
 * app whose own :root already sets shadcn tokens.
 */
export function FluentScope({ theme = 'fluent', className, children, ...props }: FluentScopeProps) {
  const [portalHost, setPortalHost] = React.useState<HTMLDivElement | null>(null);

  return (
    <div
      className={cn('contents', className)}
      data-slot='fluent-scope'
      data-theme={theme}
      {...props}
    >
      <PortalContainerProvider container={portalHost}>{children}</PortalContainerProvider>
      <div className='contents' ref={setPortalHost} data-slot='fluent-portal-host' />
    </div>
  );
}

/**
 * Switches color mode for a subtree, like a reading surface (canvas) or a note callout (accent).
 * Menus and dialogs opened inside it keep its mode.
 */
export function ColorModeScope({
  mode,
  children,
  ...props
}: React.ComponentProps<'div'> & { mode: ColorMode }) {
  const parentHost = usePortalContainer();
  const [portalHost, setPortalHost] = React.useState<HTMLDivElement | null>(null);

  return (
    <div data-mode={mode} data-slot='color-mode-scope' {...props}>
      <PortalContainerProvider container={parentHost ? portalHost : null}>
        {children}
      </PortalContainerProvider>
      {parentHost
        ? createPortal(
            <div
              className='contents'
              data-mode={mode}
              data-slot='fluent-portal-host'
              ref={setPortalHost}
            />,
            parentHost
          )
        : null}
    </div>
  );
}
