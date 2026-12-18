import type { Direction, Flow, FlowState, NoteDef } from './define';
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
  /** The sticky notes' scale: their type is a tenth of it, and they're up to 2.6 of it wide. */
  noteSlot: number;
  /** About how far each frame's stickies reach below it, by frame id. Frames without notes are 0. */
  noteStacks: Record<string, number>;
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

/** Canvas units from a frame to its first sticky, and between stickies. */
export const noteSpacing = { top: 32, gap: 24 };

/** A sticky's width: the frame's, up to 2.6 slots. */
export function noteWidth(slot: number, frameWidth: number) {
  return Math.min(frameWidth, slot * 2.6);
}

/**
 * About how far a frame's stickies reach below it, from the length of their text, so the next row
 * starts clear of them. The ems match a sticky in `canvas/notes.tsx`: 0.9em padding, a 1.5em
 * byline, a 0.4em gap, and lines 1.35em tall. Letters are taken as 0.55em wide, which errs tall.
 */
function noteStack(notes: readonly NoteDef[], slot: number, frameWidth: number) {
  if (!notes.length) return 0;
  const size = slot / 10;
  const perLine = Math.max(
    1,
    Math.floor((noteWidth(slot, frameWidth) - size * 1.8) / (size * 0.55))
  );
  const heights = notes.map(
    note => size * (1.8 + 1.5 + 0.4 + Math.ceil(note.text.length / perLine) * 1.35)
  );
  return (
    noteSpacing.top +
    heights.reduce((sum, height) => sum + height, 0) +
    noteSpacing.gap * (notes.length - 1)
  );
}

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
  const noteStacks: Record<string, number> = {};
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
    for (const id of sequence.screens) {
      noteStacks[id] = noteStack(notesOn(flow, id), noteSlot, width);
    }
    y = top + height + Math.max(0, ...sequence.screens.map(id => noteStacks[id] ?? 0)) + rowGap;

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
  const maxY = Math.max(
    0,
    ...boxes.map(frame => frame.y + frame.height + (noteStacks[frame.id] ?? 0))
  );
  return {
    frames,
    variants,
    order,
    rows,
    bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
    noteSlot,
    noteStacks,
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
