'use client';

import { useSearchParams } from 'next/navigation';
import * as React from 'react';

import { prototypes } from '@/prototypes';
import { FluentScope } from '@/registry/web/lib/scope';
import { Toaster } from '@/registry/web/ui/toaster';

import { type Display, parseState, type Rect, receive, send, type ToFrame } from './bridge';
import type { ColorMode, FlowState, Prototype } from './define';
import { FlagsProvider } from './flag';
import { pathTo } from './graph';
import { AndroidChrome } from './mobile/android';
import { type Embed, ProtoProvider } from './provider';
import { ScreenStack } from './screen-stack';

const colorModes: readonly ColorMode[] = ['hardware', 'canvas', 'accent'];

/** The iframe target: one prototype at device size, driven by the viewer or clicked on its own. */
export function PrototypeFrame({ id }: { id: string }) {
  const prototype = prototypes.find(candidate => candidate.flow.id === id);
  return prototype ? <Frame prototype={prototype} /> : null;
}

function readEmbed(value: string | null): Embed {
  return value === 'canvas' || value === 'stage' ? value : 'live';
}

function Frame({ prototype }: { prototype: Prototype }) {
  const { flow } = prototype;
  const params = useSearchParams();
  const embed = readEmbed(params.get('embed'));

  const [stack, setStack] = React.useState(() => {
    const requested = params.get('screen');
    return pathTo(flow, requested && flow.screens[requested] ? requested : flow.initialScreen);
  });
  const [state, setState] = React.useState<FlowState>(() => ({
    ...flow.state,
    ...parseState(params.get('state')),
  }));
  const [display, setDisplay] = React.useState<Display>(() => {
    const mode = params.get('mode') as ColorMode | null;
    return {
      mode: mode && colorModes.includes(mode) ? mode : (flow.mode ?? 'hardware'),
      dir: params.get('dir') === 'rtl' ? 'rtl' : 'ltr',
      flags: params.get('flags') !== 'off',
    };
  });

  React.useEffect(() => {
    if (embed === 'live') return;
    const onMessage = (event: MessageEvent) => {
      const message = receive<ToFrame>(event, window.parent);
      if (message?.type === 'state') setState(message.state);
      else if (message?.type === 'display') setDisplay(message.display);
      else if (message?.type === 'go' && flow.screens[message.screen]) {
        setStack(pathTo(flow, message.screen));
      }
    };
    window.addEventListener('message', onMessage);
    send(window.parent, { type: 'ready' });
    return () => window.removeEventListener('message', onMessage);
  }, [embed, flow]);

  const screen = stack.at(-1) ?? flow.initialScreen;

  React.useEffect(() => {
    if (embed !== 'live') {
      send(window.parent, { type: 'screen', screen, stack });
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('screen', screen);
    window.history.replaceState(null, '', url);
  }, [embed, screen, stack]);

  React.useEffect(() => {
    if (embed !== 'canvas') return;
    const measure = () => {
      const rects: Record<string, Rect> = {};
      for (const element of document.querySelectorAll<HTMLElement>('[data-proto-link]')) {
        const { x, y, width, height } = element.getBoundingClientRect();
        const link = element.dataset.protoLink;
        if (link && (width || height)) rects[link] ??= { x, y, width, height };
      }
      send(window.parent, { type: 'hotspots', rects });
    };
    const frame = requestAnimationFrame(measure);
    const settle = window.setTimeout(measure, 400);
    void document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener('resize', measure);
    };
  }, [embed, stack, state, display]);

  const onStateChange = React.useCallback(
    (next: FlowState) => {
      setState(next);
      if (embed !== 'live') send(window.parent, { type: 'state', state: next });
    },
    [embed]
  );

  const screens = (
    <ScreenStack chrome={prototype.chrome} dir={display.dir} screens={prototype.screens} />
  );

  return (
    <FluentScope data-mode={display.mode} dir={display.dir}>
      <div
        className='relative h-svh w-full overflow-hidden bg-bg-default text-fg-primary'
        data-device={flow.device}
        data-embed={embed}
        data-slot='proto-frame'
      >
        <ProtoProvider
          embed={embed}
          flow={flow}
          stack={stack}
          state={state}
          onStackChange={setStack}
          onStateChange={onStateChange}
        >
          <FlagsProvider value={display.flags}>
            {flow.device === 'phone' && embed !== 'live' ? (
              <AndroidChrome>{screens}</AndroidChrome>
            ) : (
              screens
            )}
          </FlagsProvider>
        </ProtoProvider>
        <Toaster />
      </div>
    </FluentScope>
  );
}
