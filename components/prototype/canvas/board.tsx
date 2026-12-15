'use client';

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { easing } from '@/registry/web/lib/motion';

import type { Display, Rect } from '../bridge';
import type { Flow, FlowState, LinkKind } from '../define';
import { boxOf, type FrameBox, type Layout, unsortedRow } from '../layout';
import { CanvasFrame } from './canvas-frame';
import { Edges } from './edges';
import { Notes } from './notes';

export interface BoardHandle {
  fitAll: () => void;
  fitSelection: () => void;
  actualSize: () => void;
  zoomBy: (factor: number) => void;
  /** Pans a frame to the middle without changing the zoom. */
  center: (id: string) => void;
}

interface BoardProps {
  flow: Flow;
  layout: Layout;
  state: FlowState;
  display: Display;
  kinds: ReadonlySet<LinkKind>;
  showNotes: boolean;
  selected: string | null;
  /** False while the board is hidden behind prototype mode. */
  active: boolean;
  onSelect: (id: string | null) => void;
  /** Opens a screen in the prototype, with a variant's state when it's one. */
  onOpen: (id: string, pin?: FlowState) => void;
  onZoomChange: (zoom: number) => void;
}

/** Rendered heights of a frame label and a row title at 100%, padding included. */
const frameLabelPx = 44;
const rowLabelPx = 40;
const minZoom = 0.03;
const maxZoom = 2;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type Box = Pick<FrameBox, 'x' | 'y' | 'width' | 'height'>;

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="combobox"]'))
  );
}

/** Grid dots that keep a readable spacing as you zoom. */
function gridSize(zoom: number) {
  let size = 24 * zoom;
  while (size < 14) size *= 2;
  while (size > 56) size /= 2;
  return size;
}

/**
 * Every screen of a prototype on one board. Scroll pans, ⌘ + scroll or pinch zooms at the
 * pointer, and Space + drag pans over frames. ⇧1 fits everything, ⇧2 the selection, ⇧0 goes to
 * 100%, and Tab steps through frames in reading order.
 */
export const Board = React.forwardRef<BoardHandle, BoardProps>(function Board(
  {
    flow,
    layout,
    state,
    display,
    kinds,
    showNotes,
    selected,
    active,
    onSelect,
    onOpen,
    onZoomChange,
  },
  handleRef
) {
  const container = React.useRef<HTMLDivElement>(null);
  const world = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const zoomValue = useMotionValue(1);
  const reduced = useReducedMotion();
  const [zoom, setZoom] = React.useState(1);
  const [mounted, setMounted] = React.useState<ReadonlySet<string>>(() => new Set());
  const [hotspots, setHotspots] = React.useState<Record<string, Record<string, Rect>>>({});
  const [spaceDown, setSpaceDown] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const drag = React.useRef<{
    x: number;
    y: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const selectedRef = React.useRef(selected);
  selectedRef.current = selected;

  const backgroundPosition = useTransform(() => `${x.get()}px ${y.get()}px`);
  const backgroundSize = useTransform(() => {
    const size = gridSize(zoomValue.get());
    return `${size}px ${size}px`;
  });

  // Set in the same frame as the board's transform, so labels never lag a zoom.
  const applyZoom = React.useCallback(
    (k: number) => {
      const style = world.current?.style;
      if (!style) return;
      style.setProperty('--inv-zoom', String(1 / k));
      // Labels keep their screen size as you zoom out until they'd outgrow the room the layout
      // leaves above the frames; past that they shrink with the board.
      style.setProperty(
        '--frame-label',
        String(Math.min(1 / k, layout.labels.frame / frameLabelPx))
      );
      style.setProperty('--row-label', String(Math.min(1 / k, layout.labels.row / rowLabelPx)));
    },
    [layout]
  );
  useMotionValueEvent(zoomValue, 'change', applyZoom);
  React.useLayoutEffect(() => applyZoom(zoomValue.get()), [applyZoom, zoomValue]);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const k = zoomValue.get();
      setZoom(k);
      onZoomChange(k);
      const element = container.current;
      if (!element) return;
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      const left = -x.get() / k;
      const top = -y.get() / k;
      const marginX = width / k / 4;
      const marginY = height / k / 4;
      const right = left + width / k + marginX;
      const bottom = top + height / k + marginY;
      setMounted(previous => {
        const visible = [...Object.values(layout.frames), ...layout.variants].filter(
          box =>
            !previous.has(box.id) &&
            box.x < right &&
            box.x + box.width > left - marginX &&
            box.y < bottom &&
            box.y + box.height > top - marginY
        );
        return visible.length ? new Set([...previous, ...visible.map(box => box.id)]) : previous;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const stops = [
      x.on('change', schedule),
      y.on('change', schedule),
      zoomValue.on('change', schedule),
    ];
    schedule();
    return () => {
      stops.forEach(stop => stop());
      cancelAnimationFrame(frame);
    };
  }, [x, y, zoomValue, layout, onZoomChange, active]);

  const moveTo = React.useCallback(
    (targetX: number, targetY: number, targetZoom: number, animated = true) => {
      if (animated && !reduced) {
        const options = { duration: 0.35, ease: easing.standard };
        void animate(x, targetX, options);
        void animate(y, targetY, options);
        void animate(zoomValue, targetZoom, options);
      } else {
        x.set(targetX);
        y.set(targetY);
        zoomValue.set(targetZoom);
      }
    },
    [x, y, zoomValue, reduced]
  );

  const viewport = () => container.current?.getBoundingClientRect() ?? { width: 0, height: 0 };

  const fitTo = React.useCallback(
    (box: Box, { padding = 80, limit = 1, animated = true } = {}) => {
      const { width, height } = viewport();
      if (!width || !height) return;
      const k = clamp(
        Math.min((width - padding * 2) / box.width, (height - padding * 2) / box.height),
        minZoom,
        limit
      );
      moveTo(
        (width - box.width * k) / 2 - box.x * k,
        (height - box.height * k) / 2 - box.y * k,
        k,
        animated
      );
    },
    [moveTo]
  );

  const fitAll = React.useCallback(
    (animated = true) => {
      const { bounds, noteSlot } = layout;
      fitTo(
        {
          x: bounds.x,
          y: bounds.y - 80,
          width: bounds.width,
          height: bounds.height + 80 + noteSlot,
        },
        { animated }
      );
    },
    [layout, fitTo]
  );

  /** A frame with room for its neighbors, for arriving from the prototype. */
  const focusFrame = React.useCallback(
    (id: string, animated = true) => {
      const box = boxOf(layout, id);
      if (!box) return;
      fitTo(
        { x: box.x - box.width, y: box.y - 120, width: box.width * 3, height: box.height + 240 },
        { animated }
      );
    },
    [layout, fitTo]
  );

  const center = React.useCallback(
    (id: string) => {
      const box = boxOf(layout, id);
      const { width, height } = viewport();
      if (!box || !width) return;
      const k = zoomValue.get();
      moveTo(width / 2 - (box.x + box.width / 2) * k, height / 2 - (box.y + box.height / 2) * k, k);
    },
    [layout, moveTo, zoomValue]
  );

  const zoomAround = React.useCallback(
    (factor: number, px: number, py: number, animated = false) => {
      const current = zoomValue.get();
      const next = clamp(current * factor, minZoom, maxZoom);
      const ratio = next / current;
      moveTo(px - (px - x.get()) * ratio, py - (py - y.get()) * ratio, next, animated);
    },
    [moveTo, x, y, zoomValue]
  );

  React.useImperativeHandle(
    handleRef,
    () => ({
      fitAll: () => fitAll(),
      fitSelection: () => {
        const box = selectedRef.current ? boxOf(layout, selectedRef.current) : null;
        if (box) fitTo(box, { padding: 64, limit: maxZoom });
        else fitAll();
      },
      actualSize: () => {
        const { width, height } = viewport();
        const box = selectedRef.current ? boxOf(layout, selectedRef.current) : null;
        if (box) {
          moveTo(width / 2 - (box.x + box.width / 2), height / 2 - (box.y + box.height / 2), 1);
        } else {
          zoomAround(1 / zoomValue.get(), width / 2, height / 2, true);
        }
      },
      zoomBy: factor => {
        const { width, height } = viewport();
        zoomAround(factor, width / 2, height / 2, true);
      },
      center,
    }),
    [center, fitAll, fitTo, layout, moveTo, zoomAround, zoomValue]
  );

  const initialized = React.useRef(false);
  React.useEffect(() => {
    if (!active) return;
    const settle = () => {
      const current = selectedRef.current;
      if (!initialized.current) {
        initialized.current = true;
        if (current) focusFrame(current, false);
        else fitAll(false);
      } else if (current) {
        center(current);
      }
    };
    const element = container.current;
    if (viewport().width || !element) return settle();
    // The board has no size until the page lays out; fit once it does, not at 100%.
    const observer = new ResizeObserver(() => {
      if (!viewport().width) return;
      observer.disconnect();
      settle();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [active, center, fitAll, focusFrame]);

  React.useEffect(() => {
    const element = container.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) {
        const rect = element.getBoundingClientRect();
        const delta = clamp(event.deltaY, -40, 40);
        zoomAround(Math.exp(-delta * 0.006), event.clientX - rect.left, event.clientY - rect.top);
      } else {
        x.set(x.get() - event.deltaX);
        y.set(y.get() - event.deltaY);
      }
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [x, y, zoomAround]);

  const step = React.useCallback(
    (direction: 1 | -1) => {
      const { order } = layout;
      const index = selectedRef.current ? order.indexOf(selectedRef.current) : -1;
      const next = index === -1 ? (direction === 1 ? 0 : order.length - 1) : index + direction;
      const id = order[next];
      if (!id) return false;
      onSelect(id);
      center(id);
      return true;
    },
    [layout, onSelect, center]
  );

  React.useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const onBoard =
        event.target === document.body ||
        (event.target instanceof Node && container.current?.contains(event.target));
      if (event.code === 'Space' && onBoard) {
        event.preventDefault();
        setSpaceDown(true);
      } else if (event.shiftKey && event.code === 'Digit1') {
        event.preventDefault();
        fitAll();
      } else if (event.shiftKey && event.code === 'Digit2') {
        event.preventDefault();
        const box = selectedRef.current ? boxOf(layout, selectedRef.current) : null;
        if (box) fitTo(box, { padding: 64, limit: maxZoom });
      } else if (event.shiftKey && event.code === 'Digit0') {
        event.preventDefault();
        const { width, height } = viewport();
        zoomAround(1 / zoomValue.get(), width / 2, height / 2, true);
      } else if (event.key === 'Tab' && onBoard) {
        // Past the last frame, Tab leaves the board as usual.
        if (step(event.shiftKey ? -1 : 1)) event.preventDefault();
      } else if (event.key === 'Enter' && onBoard && selectedRef.current) {
        const variant = boxOf(layout, selectedRef.current);
        if (variant && 'pin' in variant) onOpen(variant.screen, variant.pin);
        else onOpen(selectedRef.current);
      } else if (event.key === 'Escape' && onBoard) {
        onSelect(null);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') setSpaceDown(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [active, fitAll, fitTo, layout, onOpen, onSelect, step, zoomAround, zoomValue]);

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      originX: x.get(),
      originY: y.get(),
      moved: false,
    };
    setDragging(true);
  };

  const onHotspots = React.useCallback((id: string, rects: Record<string, Rect>) => {
    setHotspots(previous =>
      JSON.stringify(previous[id]) === JSON.stringify(rects)
        ? previous
        : { ...previous, [id]: rects }
    );
  }, []);

  const frames = [...Object.values(layout.frames), ...layout.variants];

  return (
    <motion.div
      aria-label={`${flow.title} canvas`}
      aria-roledescription='canvas'
      className={cn(
        'relative h-full w-full touch-none overflow-hidden bg-surface-sunken bg-[radial-gradient(var(--color-border-subtle)_1.2px,transparent_1.6px)] outline-none select-none',
        spaceDown && 'cursor-grab',
        dragging && 'cursor-grabbing'
      )}
      data-slot='canvas-board'
      ref={container}
      role='region'
      style={{ backgroundPosition, backgroundSize }}
      tabIndex={0}
      onPointerDownCapture={event => {
        if (event.button === 1 || spaceDown) {
          event.preventDefault();
          event.stopPropagation();
          startDrag(event);
        }
      }}
      onPointerDown={event => {
        const onFrame = (event.target as Element).closest('[data-slot="canvas-frame"]');
        if (event.button === 0 && !onFrame) startDrag(event);
      }}
      onPointerMove={event => {
        const current = drag.current;
        if (!current) return;
        const dx = event.clientX - current.x;
        const dy = event.clientY - current.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) current.moved = true;
        x.set(current.originX + dx);
        y.set(current.originY + dy);
      }}
      onPointerUp={event => {
        const current = drag.current;
        drag.current = null;
        setDragging(false);
        const onFrame = (event.target as Element).closest('[data-slot="canvas-frame"]');
        if (current && !current.moved && !onFrame) onSelect(null);
      }}
    >
      <motion.div
        className='absolute top-0 left-0'
        ref={world}
        style={{ x, y, scale: zoomValue, originX: 0, originY: 0 }}
      >
        {layout.rows.map(row => (
          <div
            className={cn(
              'absolute flex -translate-y-full scale-(--row-label) items-baseline gap-2 pb-3 whitespace-nowrap',
              display.dir === 'rtl' ? 'origin-bottom-right -translate-x-full' : 'origin-bottom-left'
            )}
            key={row.id}
            style={{ left: row.x, top: row.y }}
          >
            {row.id === unsortedRow ? (
              <span className='text-title text-fg-secondary'>Not in a flow yet</span>
            ) : row.variantsOf ? (
              <>
                <span className='text-overline text-fg-secondary'>Variants</span>
                <span className='text-title text-fg-primary'>{row.title}</span>
              </>
            ) : (
              <>
                <span className='text-overline text-fg-secondary'>Flow</span>
                <span className='text-title text-fg-primary'>{row.title}</span>
              </>
            )}
          </div>
        ))}
        {frames.map(box => (
          <CanvasFrame
            box={box}
            display={display}
            flow={flow}
            key={box.id}
            mounted={mounted.has(box.id)}
            selected={selected === box.id}
            state={state}
            onHotspots={onHotspots}
            onOpen={onOpen}
            onSelect={onSelect}
          />
        ))}
        {showNotes ? <Notes flow={flow} layout={layout} /> : null}
        <Edges
          flow={flow}
          hotspots={hotspots}
          kinds={kinds}
          layout={layout}
          selected={selected}
          zoom={zoom}
        />
      </motion.div>
    </motion.div>
  );
});
