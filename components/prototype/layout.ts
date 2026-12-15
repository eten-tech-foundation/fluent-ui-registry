import type { Direction, Flow, FlowState } from './define';
import { notesOn } from './graph';

export interface FrameBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** The row it was placed in: a flow id, or `unsorted`. */
  row: string;
}

/** One extra frame of a screen with variants, pinned to one value of its state key. */
export interface VariantBox extends FrameBox {
  /** The screen it draws. */
  screen: string;
  /** What it overrides in the scenario's state. */
  pin: FlowState;
  label: string;
}

export interface RowBox {
  id: string;
  title: string;
  /** Set on a row of variants: the screen they're of. */
  variantsOf?: string;
  /** Where the row's label anchors: its bottom corner on the start side, above the frame labels. */
  x: number;
  y: number;
}

export interface Layout {
  frames: Record<string, FrameBox>;
  /** Extra frames for screens with variants, each row after the row the screen is in. */
  variants: VariantBox[];
  /** Frames in reading order, for stepping with Tab. */
  order: string[];
  rows: RowBox[];
  bounds: { x: number; y: number; width: number; height: number };
  /** Room under each frame for one sticky note. */
  noteSlot: number;
  /** Height kept above the frames for their labels and for the row's title, in canvas units. */
  labels: { frame: number; row: number };
  /** Rows run right to left when `rtl`. */
  dir: Direction;
}

export interface LayoutOptions {
  /** Frame size in canvas units: the device size. */
  width: number;
  height: number;
  dir?: Direction;
}

export const unsortedRow = 'unsorted';

/**
 * Places every screen once. Each flow is a row, left to right in step order. A screen shared by
 * several flows stays at its first appearance, overlays sit right after the screen they open over,
 * and anything no flow mentions goes in an Unsorted row. Links never move anything.
 */
export function layoutFlow(flow: Flow, { width, height, dir = 'ltr' }: LayoutOptions): Layout {
  const gap = Math.max(160, Math.round(width * 0.3));
  // Variants have no links between them, so they sit closer together.
  const variantGap = Math.max(64, Math.round(width * 0.08));
  const labels = { frame: Math.round(height * 0.1), row: Math.round(height * 0.16) };
  const rowGap = Math.max(160, Math.round(height * 0.15));
  const noteSlot = Math.round(Math.min(260, Math.max(140, width * 0.35)));

  const claimed = new Set<string>();
  const overlaysOf = (id: string) =>
    Object.keys(flow.screens).filter(
      other => flow.screens[other]?.presentation && flow.screens[other]?.over === id
    );
  const claim = (id: string, row: string[]) => {
    if (claimed.has(id) || !flow.screens[id]) return;
    claimed.add(id);
    row.push(id);
    for (const overlay of overlaysOf(id)) claim(overlay, row);
  };

  const sequences: { id: string; title: string; screens: string[] }[] = [];
  for (const { id, title, steps } of flow.flows) {
    const row: string[] = [];
    for (const step of steps) claim(step, row);
    if (row.length) sequences.push({ id, title, screens: row });
  }
  const unsorted: string[] = [];
  for (const id of Object.keys(flow.screens)) {
    const over = flow.screens[id]?.over;
    if (!claimed.has(id) && !(over && flow.screens[id]?.presentation && !claimed.has(over))) {
      claim(id, unsorted);
    }
  }
  for (const id of Object.keys(flow.screens)) claim(id, unsorted);
  if (unsorted.length) sequences.push({ id: unsortedRow, title: 'Unsorted', screens: unsorted });

  const frames: Record<string, FrameBox> = {};
  const variants: VariantBox[] = [];
  const rows: RowBox[] = [];
  const order: string[] = [];
  let y = 0;
  for (const sequence of sequences) {
    const top = y + labels.row + labels.frame;
    sequence.screens.forEach((id, index) => {
      const pinned = flow.screens[id]?.position;
      frames[id] = {
        id,
        x: pinned?.x ?? index * (width + gap),
        y: pinned?.y ?? top,
        width,
        height,
        row: sequence.id,
      };
      order.push(id);
    });
    rows.push({ id: sequence.id, title: sequence.title, x: 0, y: top - labels.frame });
    const mostNotes = Math.max(0, ...sequence.screens.map(id => notesOn(flow, id).length));
    y = top + height + mostNotes * noteSlot + rowGap;

    for (const id of sequence.screens) {
      const screen = flow.screens[id];
      if (!screen?.variants) continue;
      const rowId = `${id}~variants`;
      const variantTop = y + labels.row + labels.frame;
      screen.variants.values.forEach((option, index) => {
        variants.push({
          id: `${id}~${String(option.value)}`,
          screen: id,
          pin: { [screen.variants!.key]: option.value },
          label: option.label,
          x: index * (width + variantGap),
          y: variantTop,
          width,
          height,
          row: rowId,
        });
      });
      rows.push({
        id: rowId,
        title: `${screen.title}, ${screen.variants.label}`,
        variantsOf: id,
        x: 0,
        y: variantTop - labels.frame,
      });
      y = variantTop + height + rowGap;
    }
  }

  if (dir === 'rtl') {
    const right = Math.max(
      0,
      ...Object.values(frames)
        .filter(frame => !flow.screens[frame.id]?.position)
        .map(frame => frame.x + frame.width),
      ...variants.map(frame => frame.x + frame.width)
    );
    for (const frame of Object.values(frames)) {
      if (!flow.screens[frame.id]?.position) frame.x = right - frame.x - frame.width;
    }
    for (const frame of variants) frame.x = right - frame.x - frame.width;
    for (const row of rows) row.x = right;
  }

  const boxes = [...Object.values(frames), ...variants];
  const minX = Math.min(0, ...boxes.map(frame => frame.x));
  const minY = Math.min(0, ...boxes.map(frame => frame.y));
  const maxX = Math.max(0, ...boxes.map(frame => frame.x + frame.width));
  const maxY = Math.max(0, ...boxes.map(frame => frame.y + frame.height));
  return {
    frames,
    variants,
    order,
    rows,
    bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
    noteSlot,
    labels,
    dir,
  };
}

/** The frame or variant drawn for a canvas id, like `chapter` or `chapter~peer`. */
export function boxOf(layout: Layout, id: string): FrameBox | VariantBox | undefined {
  return layout.frames[id] ?? layout.variants.find(variant => variant.id === id);
}

/**
 * Splits a canvas id into its screen and, for a variant, the state it pins. Returns null when the
 * id names no screen, or a value the screen's variants don't list.
 */
export function readCanvasId(flow: Flow, id: string): { screen: string; pin?: FlowState } | null {
  const [screenId, value] = id.split('~');
  const screen = flow.screens[screenId];
  if (!screen) return null;
  if (value === undefined) return { screen: screenId };
  const option = screen.variants?.values.find(option => String(option.value) === value);
  if (!screen.variants || !option) return null;
  return { screen: screenId, pin: { [screen.variants.key]: option.value } };
}
