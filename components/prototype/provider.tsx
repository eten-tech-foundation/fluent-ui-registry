'use client';

import * as React from 'react';

import type { Flow, FlowState } from './define';
import * as graph from './graph';

/**
 * - `live`: a full-window prototype, as on a phone.
 * - `stage`: the clickable frame in prototype mode.
 * - `canvas`: a still frame on the board. Nothing animates or takes focus.
 */
export type Embed = 'live' | 'stage' | 'canvas';

interface ProtoContextValue {
  flow: Flow;
  stack: readonly string[];
  /** The screen on top, which is an overlay while one is open. */
  screen: string;
  /** The screen drawn underneath an open overlay, or the top screen. */
  base: string;
  state: FlowState;
  setState: (patch: FlowState) => void;
  /** Follows a link declared in the flow. Unknown and related links throw. */
  follow: (linkId: string) => void;
  back: () => void;
  /** Opens a root from the chrome, like a sidebar item. */
  goRoot: (screenId: string) => void;
  embed: Embed;
}

const ProtoContext = React.createContext<ProtoContextValue | null>(null);

export function useProto(): ProtoContextValue {
  const context = React.useContext(ProtoContext);
  if (!context) throw new Error('useProto must be used inside a prototype frame.');
  return context;
}

export interface ProtoProviderProps {
  flow: Flow;
  stack: readonly string[];
  onStackChange: (stack: string[]) => void;
  state: FlowState;
  /** Called when a screen changes the scenario, like finishing a download. */
  onStateChange: (state: FlowState) => void;
  embed: Embed;
  children: React.ReactNode;
}

export function ProtoProvider({
  flow,
  stack,
  onStackChange,
  state,
  onStateChange,
  embed,
  children,
}: ProtoProviderProps) {
  const screen = stack.at(-1) ?? flow.initialScreen;

  const value = React.useMemo<ProtoContextValue>(() => {
    const top = stack.at(-1);
    return {
      flow,
      stack,
      screen,
      base: graph.baseOf(flow, screen),
      state,
      setState: patch => onStateChange({ ...state, ...patch }),
      follow: linkId => {
        const link = graph.findLink(flow, linkId);
        if (top && link.from !== top && link.from !== graph.baseOf(flow, top)) {
          console.warn(`Link "${linkId}" starts at "${link.from}", but "${top}" is showing.`);
        }
        onStackChange(graph.follow(flow, stack, linkId));
      },
      back: () => onStackChange(graph.back(stack)),
      goRoot: screenId => onStackChange(graph.goRoot(flow, stack, screenId)),
      embed,
    };
  }, [flow, stack, screen, state, onStackChange, onStateChange, embed]);

  return <ProtoContext.Provider value={value}>{children}</ProtoContext.Provider>;
}
