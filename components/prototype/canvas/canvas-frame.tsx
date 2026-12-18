'use client';

import { ArrowSquareOutIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

import { AgreedBadge } from '../agreed';
import { type Display, type FromFrame, frameUrl, type Rect, receive, send } from '../bridge';
import type { Flow, FlowState } from '../define';
import type { FrameBox, VariantBox } from '../layout';
import { hatched } from '../stub-screen';

interface CanvasFrameProps {
  flow: Flow;
  /** A screen's frame, or one of its variants. */
  box: FrameBox | VariantBox;
  /** Load the screen. Frames stay as placeholders until they first scroll into view. */
  mounted: boolean;
  selected: boolean;
  state: FlowState;
  display: Display;
  onSelect: (id: string) => void;
  onOpen: (id: string, pin?: FlowState) => void;
  onHotspots: (id: string, rects: Record<string, Rect>) => void;
}

/** One screen on the board: a still, device-sized iframe with its name above it. */
export const CanvasFrame = React.memo(function CanvasFrame({
  flow,
  box,
  mounted,
  selected,
  state,
  display,
  onSelect,
  onOpen,
  onHotspots,
}: CanvasFrameProps) {
  const variant = 'screen' in box ? box : undefined;
  const screenId = variant?.screen ?? box.id;
  const screen = flow.screens[screenId];
  const phone = flow.device === 'phone';
  const title = variant?.label ?? screen?.title ?? box.id;
  const frameState = React.useMemo(
    () => (variant ? { ...state, ...variant.pin } : state),
    [state, variant]
  );
  return (
    <div
      className='absolute'
      data-screen={box.id}
      data-slot='canvas-frame'
      style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      onClick={event => {
        event.stopPropagation();
        onSelect(box.id);
      }}
      onDoubleClick={() => onOpen(screenId, variant?.pin)}
    >
      <div
        className='absolute start-0 bottom-full flex origin-bottom-left scale-(--frame-label) flex-col pb-2'
        style={{ maxWidth: `calc(${box.width}px / var(--frame-label))` }}
      >
        <span className='flex min-w-0 items-center gap-2'>
          <span
            className={cn(
              'truncate text-label',
              selected ? 'text-accent-primary' : 'text-fg-primary'
            )}
            title={title}
          >
            {title}
          </span>
          {screen?.agreed ? <AgreedBadge agreed={screen.agreed} /> : null}
        </span>
        <span className='truncate font-meta text-meta text-fg-secondary'>
          {variant
            ? `${screenId} · ${Object.entries(variant.pin)
                .map(([key, value]) => `${key} ${String(value)}`)
                .join(', ')}`
            : box.id}
          {screen?.presentation ? ` · ${screen.presentation}` : null}
        </span>
      </div>
      <div
        className={cn(
          'h-full w-full cursor-pointer overflow-hidden bg-bg-default shadow-soft',
          phone ? 'rounded-[28px]' : 'rounded-box',
          selected &&
            'outline-[length:calc(3px*var(--inv-zoom))] outline-offset-[calc(6px*var(--inv-zoom))] outline-accent-primary outline-solid'
        )}
      >
        {screen?.stub ? (
          <StubFrame figma={screen.figma} title={screen.title} />
        ) : mounted ? (
          <LiveFrame
            display={display}
            flow={flow}
            frameId={box.id}
            id={screenId}
            size={box}
            state={frameState}
            title={title}
            onHotspots={onHotspots}
          />
        ) : (
          <div className='flex h-full items-center justify-center bg-surface-default text-heading text-fg-inactive'>
            {screen?.title}
          </div>
        )}
      </div>
    </div>
  );
});

function StubFrame({ title, figma }: { title: string; figma?: string }) {
  return (
    <div
      className={cn(
        'flex h-full flex-col items-center justify-center gap-4 bg-surface-default p-8 text-center',
        hatched
      )}
    >
      <span className='rounded-box bg-surface-highlight px-6 py-4 shadow-soft'>
        <span className='block text-overline text-fg-secondary'>Not built</span>
        <span className='block text-heading text-fg-primary'>{title}</span>
      </span>
      {figma ? (
        <a
          className='inline-flex items-center gap-1.5 rounded-control bg-surface-highlight px-4 py-2 text-label text-fg-primary shadow-soft hover:bg-surface-default'
          href={figma}
          rel='noreferrer'
          target='_blank'
          onClick={event => event.stopPropagation()}
        >
          Figma <ArrowSquareOutIcon className='size-4' />
        </a>
      ) : null}
    </div>
  );
}

interface LiveFrameProps {
  flow: Flow;
  /** The screen it loads. */
  id: string;
  /** The frame's own id on the board, for its hotspots. */
  frameId: string;
  title: string;
  size: { width: number; height: number };
  state: FlowState;
  display: Display;
  onHotspots: (id: string, rects: Record<string, Rect>) => void;
}

function LiveFrame({ flow, id, frameId, title, size, state, display, onHotspots }: LiveFrameProps) {
  const ref = React.useRef<HTMLIFrameElement>(null);
  // The address is fixed at mount so knob changes post a message instead of reloading the frame.
  const [src] = React.useState(() =>
    frameUrl(flow.id, { embed: 'canvas', screen: id, state, display })
  );
  const latest = React.useRef({ state, display });

  React.useEffect(() => {
    latest.current = { state, display };
    send(ref.current?.contentWindow, { type: 'state', state });
    send(ref.current?.contentWindow, { type: 'display', display });
  }, [state, display]);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const message = receive<FromFrame>(event, ref.current?.contentWindow);
      if (message?.type === 'ready') {
        send(ref.current?.contentWindow, { type: 'state', state: latest.current.state });
        send(ref.current?.contentWindow, { type: 'display', display: latest.current.display });
      } else if (message?.type === 'hotspots') {
        onHotspots(frameId, message.rects);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameId, onHotspots]);

  return (
    <iframe
      aria-hidden
      className='pointer-events-none block border-0'
      inert
      ref={ref}
      src={src}
      style={{ width: size.width, height: size.height }}
      tabIndex={-1}
      title={title}
    />
  );
}
