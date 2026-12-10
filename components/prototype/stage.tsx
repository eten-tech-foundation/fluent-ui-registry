'use client';

import * as React from 'react';

import { type Display, type FromFrame, frameUrl, receive, send } from './bridge';
import type { DeviceSize, Flow, FlowState } from './define';
import { AndroidFrame } from './mobile/android';

export interface StageRequest {
  screen: string;
  /** Changes on every request, so asking for the same screen twice still goes there. */
  nonce: number;
}

interface StageProps {
  flow: Flow;
  /** The screen the frame opens on. Later jumps go through `request`. */
  initialScreen: string;
  request: StageRequest | null;
  state: FlowState;
  display: Display;
  /** Null fills the stage, for desktop prototypes. */
  size: DeviceSize | null;
  onScreenChange: (screen: string) => void;
  onStateChange: (state: FlowState) => void;
}

const bezel = 24;

/** The clickable prototype: one live frame, in a phone bezel or at desktop size. */
export function Stage({
  flow,
  initialScreen,
  request,
  state,
  display,
  size,
  onScreenChange,
  onStateChange,
}: StageProps) {
  const container = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef<HTMLIFrameElement>(null);
  const [src] = React.useState(() =>
    frameUrl(flow.id, { embed: 'stage', screen: initialScreen, state, display })
  );
  const [scale, setScale] = React.useState(1);
  const latest = React.useRef({ state, display, request });

  React.useEffect(() => {
    latest.current = { state, display, request };
    send(frame.current?.contentWindow, { type: 'state', state });
    send(frame.current?.contentWindow, { type: 'display', display });
  }, [state, display, request]);

  React.useEffect(() => {
    if (request) send(frame.current?.contentWindow, { type: 'go', screen: request.screen });
  }, [request]);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const message = receive<FromFrame>(event, frame.current?.contentWindow);
      if (message?.type === 'ready') {
        const { state, display, request } = latest.current;
        send(frame.current?.contentWindow, { type: 'state', state });
        send(frame.current?.contentWindow, { type: 'display', display });
        // A request made while the frame was still loading never arrived.
        if (request) send(frame.current?.contentWindow, { type: 'go', screen: request.screen });
      } else if (message?.type === 'screen') {
        onScreenChange(message.screen);
      } else if (message?.type === 'state') {
        onStateChange(message.state);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onScreenChange, onStateChange]);

  React.useEffect(() => {
    const element = container.current;
    if (!element || !size) return;
    const phone = flow.device === 'phone';
    const outerWidth = size.width + (phone ? bezel : 0);
    const outerHeight = size.height + (phone ? bezel : 0);
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setScale(Math.min(1, (width - 48) / outerWidth, (height - 48) / outerHeight));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [flow.device, size]);

  const iframe = (
    <iframe
      className='block h-full w-full border-0'
      ref={frame}
      src={src}
      title={`${flow.title} prototype`}
    />
  );

  if (!size) {
    return (
      <div className='h-full w-full' data-slot='proto-stage' ref={container}>
        {iframe}
      </div>
    );
  }

  return (
    <div
      className='flex h-full w-full items-center justify-center overflow-hidden'
      data-slot='proto-stage'
      ref={container}
    >
      <div className='shrink-0' style={{ transform: `scale(${scale})` }}>
        {flow.device === 'phone' ? (
          <AndroidFrame height={size.height} width={size.width}>
            {iframe}
          </AndroidFrame>
        ) : (
          <div
            className='overflow-hidden rounded-box border border-border-subtle shadow-floating'
            style={{ width: size.width, height: size.height }}
          >
            {iframe}
          </div>
        )}
      </div>
    </div>
  );
}
