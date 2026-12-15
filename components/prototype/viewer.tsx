'use client';

import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowSquareOutIcon,
  CornersOutIcon,
  MinusIcon,
  MoonIcon,
  PlusIcon,
  SidebarSimpleIcon,
  SunIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import * as React from 'react';

import { flows } from '@/prototypes/flows';
import { cn } from '@/registry/web/lib/cn';
import { FluentScope } from '@/registry/web/lib/scope';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import { IconButton } from '@/registry/web/ui/icon-button';
import { iconButtonVariants } from '@/registry/web/ui/icon-button-variants';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';

import { briefFor } from './brief';
import { type Display, frameUrl } from './bridge';
import { Board, type BoardHandle } from './canvas/board';
import {
  type ColorMode,
  type Flow,
  type FlowState,
  type LinkKind,
  linkKinds,
  sizeOf,
} from './define';
import { KnobsPanel } from './knobs-panel';
import { layoutFlow, readCanvasId } from './layout';
import { Stage, type StageRequest } from './stage';

type View = 'prototype' | 'canvas';

/**
 * The viewer's own look: the toolbar, panel, stage and canvas behind the screens. It never
 * changes the screens, which take the color mode their app gives them.
 */
type ViewerTheme = 'light' | 'dark';
const viewerThemes: { theme: ViewerTheme; label: string; Icon: typeof SunIcon }[] = [
  { theme: 'light', label: 'Light', Icon: SunIcon },
  { theme: 'dark', label: 'Dark', Icon: MoonIcon },
];
const themeKey = 'fluent-prototype-theme';
const themeModes: Record<ViewerTheme, ColorMode> = { light: 'hardware', dark: 'canvas' };
const themeListeners = new Set<() => void>();

/** The viewer theme, kept in local storage so every prototype opens the way you left it. */
function useViewerTheme(): [ViewerTheme, (theme: ViewerTheme) => void] {
  const theme = React.useSyncExternalStore<ViewerTheme>(
    listener => {
      themeListeners.add(listener);
      window.addEventListener('storage', listener);
      return () => {
        themeListeners.delete(listener);
        window.removeEventListener('storage', listener);
      };
    },
    () => (window.localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'),
    () => 'light'
  );
  const setTheme = React.useCallback((next: ViewerTheme) => {
    window.localStorage.setItem(themeKey, next);
    themeListeners.forEach(listener => listener());
  }, []);
  return [theme, setTheme];
}

export function PrototypeViewer({ id }: { id: string }) {
  const flow = flows.find(candidate => candidate.id === id);
  return flow ? <Viewer flow={flow} /> : null;
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="combobox"]'))
  );
}

function Viewer({ flow }: { flow: Flow }) {
  const params = useSearchParams();
  const view: View = params.get('mode') === 'canvas' ? 'canvas' : 'prototype';
  const requested = params.get('screen');
  // On the canvas a selection can be a variant, like `chapter~peer`; elsewhere it's the screen.
  const picked = requested ? readCanvasId(flow, requested) : null;
  const selected = picked ? requested : null;
  const screen = picked?.screen ?? null;
  const variantLabel = React.useMemo(() => {
    const options = picked?.pin && screen ? flow.screens[screen]?.variants : undefined;
    return options?.values.find(option => option.value === picked?.pin?.[options.key])?.label;
  }, [flow, picked, screen]);

  const [state, setState] = React.useState<FlowState>(() => ({ ...flow.state }));
  // Screens always render in the prototype's own color mode, as the app draws them.
  const [showFlags, setShowFlags] = React.useState(true);
  const display = React.useMemo<Display>(
    () => ({ mode: flow.mode ?? 'hardware', dir: 'ltr', flags: showFlags }),
    [flow.mode, showFlags]
  );
  const [theme, setTheme] = useViewerTheme();
  const [sizeId, setSizeId] = React.useState(
    flow.device === 'desktop' ? 'fill' : sizeOf('phone').id
  );
  const [kinds, setKinds] = React.useState<ReadonlySet<LinkKind>>(() => new Set(linkKinds));
  const [showNotes, setShowNotes] = React.useState(true);
  const [panelOpen, setPanelOpen] = React.useState(true);
  const [request, setRequest] = React.useState<StageRequest | null>(null);
  const [zoom, setZoom] = React.useState(1);
  const [seen, setSeen] = React.useState<ReadonlySet<View>>(() => new Set([view]));
  const board = React.useRef<BoardHandle>(null);
  const [stageScreen, setStageScreen] = React.useState(screen ?? flow.initialScreen);

  if (!seen.has(view)) setSeen(new Set([...seen, view]));

  const setParams = React.useCallback((next: { mode?: View; screen?: string | null }) => {
    const search = new URLSearchParams(window.location.search);
    if (next.mode === 'canvas') search.set('mode', 'canvas');
    else if (next.mode === 'prototype') search.delete('mode');
    if (next.screen) search.set('screen', next.screen);
    else if (next.screen === null) search.delete('screen');
    const query = search.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }, []);

  const openInPrototype = React.useCallback(
    (id: string) => {
      setParams({ mode: 'prototype', screen: id });
      // A stage that hasn't mounted yet opens on the screen; a live one is asked to go there.
      if (!seen.has('prototype')) setStageScreen(id);
      else if (id !== stageScreen) setRequest({ screen: id, nonce: Date.now() });
    },
    [seen, setParams, stageScreen]
  );

  const switchTo = React.useCallback(
    (next: View) => {
      if (next === 'canvas') return setParams({ mode: 'canvas', screen: stageScreen });
      // Leaving a selected variant opens the prototype in that variant's state.
      if (picked?.pin) setState(current => ({ ...current, ...picked.pin }));
      openInPrototype(screen ?? stageScreen);
    },
    [openInPrototype, picked, screen, setParams, stageScreen]
  );

  const onStageScreen = React.useCallback(
    (id: string) => {
      setStageScreen(id);
      if (new URLSearchParams(window.location.search).get('mode') !== 'canvas') {
        setParams({ screen: id });
      }
    },
    [setParams]
  );

  const onSelect = React.useCallback((id: string | null) => setParams({ screen: id }), [setParams]);

  const size = sizeOf(flow.device, sizeId);
  // The map always reads left to right. Direction is a property of a screen's text, not of the map.
  const layout = React.useMemo(
    () => layoutFlow(flow, { width: size.width, height: size.height }),
    [flow, size.width, size.height]
  );

  const copyBrief = React.useCallback(
    (id: string) =>
      navigator.clipboard.writeText(
        briefFor(flow, id, `${window.location.origin}/prototype/${flow.id}?screen=${id}`)
      ),
    [flow]
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'p' && view !== 'prototype') switchTo('prototype');
      else if (event.key === 'c' && view !== 'canvas') switchTo('canvas');
      else if (event.key === 't') setTheme(theme === 'light' ? 'dark' : 'light');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setTheme, switchTo, theme, view]);

  const restart = () => {
    setState({ ...flow.state });
    setRequest({ screen: flow.initialScreen, nonce: Date.now() });
  };

  return (
    <FluentScope data-mode={themeModes[theme]}>
      <div className='flex h-svh flex-col bg-bg-default text-fg-primary' data-slot='proto-viewer'>
        <header className='grid h-12 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-border-subtle bg-surface-default px-3'>
          <div className='flex min-w-0 items-center gap-2'>
            <Link
              aria-label='All prototypes'
              className={iconButtonVariants({ size: 'sm' })}
              href='/prototype'
              title='All prototypes'
            >
              <ArrowLeftIcon />
            </Link>
            <h1 className='truncate text-label'>{flow.title}</h1>
            <Badge className='max-sm:hidden' variant='outline'>
              {flow.device === 'phone' ? 'Fluent Mobile · Android' : 'Fluent web'}
            </Badge>
          </div>
          <Tabs value={view} variant='segmented' onValueChange={next => switchTo(next as View)}>
            <TabsList aria-label='View'>
              <TabsTrigger title='Prototype (P)' value='prototype'>
                Prototype
              </TabsTrigger>
              <TabsTrigger title='Canvas (C)' value='canvas'>
                Canvas
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className='flex items-center justify-end gap-1'>
            <Tabs
              className='max-md:hidden'
              value={theme}
              variant='segmented'
              onValueChange={next => setTheme(next as ViewerTheme)}
            >
              <TabsList aria-label='Viewer theme'>
                {viewerThemes.map(({ theme: value, label, Icon }) => (
                  <TabsTrigger
                    aria-label={`${label} viewer`}
                    key={value}
                    title={`${label} viewer (T). Screens keep their own colors.`}
                    value={value}
                  >
                    <Icon />
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <span aria-hidden className='mx-1 h-5 w-px bg-border-subtle max-md:hidden' />
            {view === 'prototype' ? (
              <>
                <Button size='sm' variant='ghost' onClick={restart}>
                  <ArrowCounterClockwiseIcon />
                  Restart
                </Button>
                <a
                  aria-label='Open full screen, for a real device'
                  className={iconButtonVariants({ size: 'sm' })}
                  href={frameUrl(flow.id, { screen: stageScreen })}
                  rel='noreferrer'
                  target='_blank'
                  title='Open full screen, for a real device'
                >
                  <ArrowSquareOutIcon />
                </a>
              </>
            ) : (
              <>
                <IconButton
                  label='Zoom out'
                  size='sm'
                  onClick={() => board.current?.zoomBy(1 / 1.25)}
                >
                  <MinusIcon />
                </IconButton>
                <button
                  className='h-8 w-14 cursor-pointer rounded-control text-label text-fg-secondary tabular-nums hover:bg-surface-sunken hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:outline-none'
                  title='Zoom to 100% (⇧0)'
                  type='button'
                  onClick={() => board.current?.actualSize()}
                >
                  {Math.round(zoom * 100)}%
                </button>
                <IconButton label='Zoom in' size='sm' onClick={() => board.current?.zoomBy(1.25)}>
                  <PlusIcon />
                </IconButton>
                <IconButton
                  label='Fit everything (⇧1)'
                  size='sm'
                  onClick={() => board.current?.fitAll()}
                >
                  <CornersOutIcon />
                </IconButton>
              </>
            )}
            <IconButton
              aria-expanded={panelOpen}
              label={panelOpen ? 'Hide panel' : 'Show panel'}
              size='sm'
              onClick={() => setPanelOpen(open => !open)}
            >
              <SidebarSimpleIcon className='-scale-x-100' />
            </IconButton>
          </div>
        </header>
        <div className='flex min-h-0 flex-1'>
          <main className='relative min-w-0 flex-1 bg-surface-sunken'>
            {seen.has('prototype') ? (
              <div
                aria-hidden={view !== 'prototype'}
                className={cn(
                  'absolute inset-0',
                  view !== 'prototype' && 'pointer-events-none invisible'
                )}
              >
                <Stage
                  display={display}
                  flow={flow}
                  initialScreen={stageScreen}
                  key={sizeId === 'fill' ? 'fill' : 'fixed'}
                  request={request}
                  size={sizeId === 'fill' ? null : size}
                  state={state}
                  onScreenChange={onStageScreen}
                  onStateChange={setState}
                />
              </div>
            ) : null}
            {seen.has('canvas') ? (
              <div
                aria-hidden={view !== 'canvas'}
                className={cn(
                  'absolute inset-0',
                  view !== 'canvas' && 'pointer-events-none invisible'
                )}
              >
                <Board
                  active={view === 'canvas'}
                  display={display}
                  flow={flow}
                  kinds={kinds}
                  layout={layout}
                  ref={board}
                  selected={selected}
                  showNotes={showNotes}
                  state={state}
                  onOpen={(id, pin) => {
                    if (pin) setState(current => ({ ...current, ...pin }));
                    openInPrototype(id);
                  }}
                  onSelect={onSelect}
                  onZoomChange={setZoom}
                />
              </div>
            ) : null}
          </main>
          {panelOpen ? (
            <aside
              aria-label='Prototype settings'
              className='w-80 shrink-0 overflow-y-auto border-s border-border-subtle bg-surface-default'
            >
              <KnobsPanel
                flow={flow}
                kinds={kinds}
                selected={screen}
                variant={view === 'canvas' ? variantLabel : undefined}
                showFlags={showFlags}
                showNotes={showNotes}
                sizeId={sizeId}
                state={state}
                view={view}
                onCopyBrief={copyBrief}
                onKindsChange={setKinds}
                onOpen={id => {
                  // Opening a selected variant opens the prototype in that variant's state.
                  if (view === 'canvas' && picked?.pin && id === screen) {
                    setState(current => ({ ...current, ...picked.pin }));
                  }
                  openInPrototype(id);
                }}
                onSelect={id => {
                  // In the prototype, a screen named in the panel is a place to go.
                  if (view === 'prototype') return openInPrototype(id);
                  onSelect(id);
                  board.current?.center(id);
                }}
                onShowFlagsChange={setShowFlags}
                onShowNotesChange={setShowNotes}
                onSizeChange={setSizeId}
                onStateChange={setState}
              />
            </aside>
          ) : null}
        </div>
      </div>
    </FluentScope>
  );
}
