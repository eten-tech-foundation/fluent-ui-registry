import type { ComponentType, ReactNode } from 'react';

/*
 * A prototype's flow is plain data: tests, the canvas layout, and agent tooling read it without
 * rendering anything. Keep React out of flow files; screens bind to it in the prototype's index.
 */

export type Device = 'phone' | 'desktop';
export type ColorMode = 'hardware' | 'canvas' | 'accent';
export type Direction = 'ltr' | 'rtl';

/**
 * - `navigate`: a control moves to another screen.
 * - `overlay`: a control opens a sheet or dialog over its own screen.
 * - `conditional`: like navigate, but only when `when` holds.
 * - `related`: nothing navigates. Two features are coupled, and the canvas says so.
 */
export type LinkKind = 'navigate' | 'overlay' | 'conditional' | 'related';

export const linkKinds: readonly LinkKind[] = ['navigate', 'overlay', 'conditional', 'related'];

/** `new` and `backlog` mark proposals, like `ProtoFlag` does inside a screen. */
export type NoteKind = 'question' | 'todo' | 'decision' | 'note' | 'new' | 'backlog';

export type StateValue = boolean | string | number;
export type FlowState = Record<string, StateValue>;

export interface ScreenDef {
  title: string;
  /** A sentence on what the screen is for. Overlays show it under their title. */
  description?: string;
  /** Opens as a sheet or dialog over the `over` screen instead of replacing it. */
  presentation?: 'sheet' | 'dialog';
  over?: string;
  /** Not built yet. The canvas draws a hatched frame and the prototype a placeholder. */
  stub?: boolean;
  /** The Figma frame for a stub, or for comparing a built screen. */
  figma?: string;
  /** The matching route in the real app, like `(app)/(stack)/passage` or `/projects/$projectId`. */
  route?: string;
  /** Pins the frame on the canvas, in canvas units, instead of its auto-layout spot. */
  position?: { x: number; y: number };
  /** The phone status bar's color mode on this screen, like canvas over a dark hero. */
  statusBarMode?: ColorMode;
  /**
   * Draws the screen again for each value of one state key, side by side in a row of its own on
   * the canvas, like a chapter page at every stage. The prototype still shows it once.
   */
  variants?: ScreenVariants;
  /**
   * The screen is the direction: build it as drawn. Only a built screen with no open question or
   * todo can be agreed. Changing an agreed screen's design takes this off until it's agreed again.
   */
  agreed?: Agreement;
}

/** Who agreed a screen is the direction, and when. */
export interface Agreement {
  /** The person who agreed, by the name they go by, like a note's `by`. */
  by: string;
  /** The day they agreed, as `YYYY-MM-DD`. */
  date: string;
}

export interface ScreenVariants {
  /** The state key each frame pins. */
  key: string;
  /** Names the row, like "every stage". */
  label: string;
  values: { value: StateValue; label: string }[];
}

export interface FlowDef {
  id: string;
  title: string;
  /** Screen ids in the order a person moves through them. */
  steps: string[];
}

export interface LinkDef {
  id: string;
  from: string;
  to: string;
  kind: LinkKind;
  /** The condition on a conditional link, like "offline". */
  when?: string;
  /** What a related link couples, in a sentence. */
  label?: string;
}

export interface NoteDef {
  on: string;
  kind: NoteKind;
  /**
   * The person whose question or decision it is, by the name they go by, like "Chad W". Not the
   * agent that typed it. The canvas shows their initials.
   */
  by: string;
  /** The day it was written or last changed, as `YYYY-MM-DD`. */
  date: string;
  text: string;
}

export type KnobDef =
  | { key: string; label: string; kind: 'toggle' }
  | {
      key: string;
      label: string;
      kind: 'select';
      options: readonly { value: string; label: string }[];
    };

export interface Flow {
  id: string;
  title: string;
  description?: string;
  device: Device;
  /** The color mode screens open in. Defaults to hardware. */
  mode?: ColorMode;
  initialScreen: string;
  /** The scenario: values screens read with `useProto().state` and knobs change. */
  state: FlowState;
  knobs?: readonly KnobDef[];
  /**
   * Top-level screens reached from persistent chrome, like a sidebar or drawer. They're drawn as
   * chrome rather than arrows, and screens reach them with `<ProtoLink root>`.
   */
  roots?: readonly string[];
  /** The state key that turns the phone status bar's connection icons on and off. */
  statusBar?: { onlineKey?: string };
  screens: Record<string, ScreenDef>;
  flows: readonly FlowDef[];
  links: readonly LinkDef[];
  notes?: readonly NoteDef[];
}

export function defineFlow<const F extends Flow>(flow: F): F {
  return flow;
}

export interface Prototype {
  flow: Flow;
  /** One component per screen id. Stubs can leave theirs out. */
  screens: Partial<Record<string, ComponentType>>;
  /**
   * App chrome that stays mounted around every screen, like a sidebar and top bar. Overlays render
   * above it. On phone, screens slide in absolutely, so give the slot `relative`.
   */
  chrome?: ComponentType<{ children: ReactNode }>;
}

export function definePrototype<const F extends Flow>(
  flow: F,
  screens: { [K in keyof F['screens']]?: ComponentType },
  options: { chrome?: Prototype['chrome'] } = {}
): Prototype {
  return { flow, screens, ...options };
}

export interface DeviceSize {
  id: string;
  label: string;
  width: number;
  height: number;
}

/** The first size per device is the default and the canvas size. */
export const deviceSizes: Record<Device, readonly DeviceSize[]> = {
  phone: [
    { id: 'pixel', label: 'Pixel 8 · 412 × 915', width: 412, height: 915 },
    { id: 'compact', label: 'Compact · 360 × 800', width: 360, height: 800 },
  ],
  desktop: [
    { id: 'laptop', label: 'Laptop · 1440 × 900', width: 1440, height: 900 },
    { id: 'desktop', label: 'Desktop · 1920 × 1080', width: 1920, height: 1080 },
    { id: 'small', label: 'Small · 1280 × 800', width: 1280, height: 800 },
    { id: 'narrow', label: 'Narrow · 960 × 720', width: 960, height: 720 },
  ],
};

export function sizeOf(device: Device, sizeId?: string): DeviceSize {
  const sizes = deviceSizes[device];
  return sizes.find(size => size.id === sizeId) ?? sizes[0]!;
}

/** Where a screen's component lives, by convention. The integrity test holds every prototype to it. */
export function screenFile(flowId: string, screenId: string): string {
  return `prototypes/${flowId}/screens/${screenId}.tsx`;
}

export function flowFile(flowId: string): string {
  return `prototypes/${flowId}/flow.ts`;
}
