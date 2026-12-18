import type { ColorMode, Direction, FlowState } from './define';

/** Messages between the viewer and its same-origin frames. */

export interface Display {
  mode: ColorMode;
  dir: Direction;
  /** Whether `ProtoFlag` outlines and tags show. */
  flags: boolean;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ToFrame =
  | { type: 'state'; state: FlowState }
  | { type: 'display'; display: Display }
  | { type: 'go'; screen: string };

export type FromFrame =
  | { type: 'ready' }
  | { type: 'screen'; screen: string; stack: string[] }
  | { type: 'state'; state: FlowState }
  /** Where each link's trigger sits in the frame, keyed by link id. */
  | { type: 'hotspots'; rects: Record<string, Rect> };

const tag = 'fluent-prototype';

export function send(target: Window | null | undefined, message: ToFrame | FromFrame) {
  target?.postMessage({ tag, ...message }, window.location.origin);
}

/** The message if it came from `source` on this origin, or null. */
export function receive<T extends ToFrame | FromFrame>(
  event: MessageEvent,
  source: Window | null | undefined
): T | null {
  if (event.origin !== window.location.origin || !source || event.source !== source) return null;
  const data = event.data as { tag?: string } | null;
  return data?.tag === tag ? (data as unknown as T) : null;
}

export interface FrameParams {
  screen?: string;
  embed?: 'stage' | 'canvas';
  state?: FlowState;
  display?: Display;
}

export function frameUrl(flowId: string, params: FrameParams): string {
  const search = new URLSearchParams();
  if (params.embed) search.set('embed', params.embed);
  if (params.screen) search.set('screen', params.screen);
  if (params.display) {
    search.set('mode', params.display.mode);
    search.set('dir', params.display.dir);
    if (!params.display.flags) search.set('flags', 'off');
  }
  if (params.state) search.set('state', JSON.stringify(params.state));
  return `/prototype/${flowId}/frame?${search}`;
}

export function parseState(value: string | null): FlowState {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? (parsed as FlowState) : {};
  } catch {
    return {};
  }
}
