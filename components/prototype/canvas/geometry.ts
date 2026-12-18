import type { Rect } from '../bridge';
import type { Direction } from '../define';
import type { FrameBox } from '../layout';

export interface Point {
  x: number;
  y: number;
}

export interface EdgeGeometry {
  /** SVG path data for one cubic curve. */
  d: string;
  start: Point;
  end: Point;
  /** The curve's midpoint, for its label. */
  mid: Point;
  /** The direction the curve arrives in, in radians, for the arrowhead. */
  angle: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function curve(p0: Point, p1: Point, p2: Point, p3: Point): EdgeGeometry {
  return {
    d: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
    start: p0,
    end: p3,
    mid: { x: (p0.x + 3 * p1.x + 3 * p2.x + p3.x) / 8, y: (p0.y + 3 * p1.y + 3 * p2.y + p3.y) / 8 },
    angle: Math.atan2(p3.y - p2.y, p3.x - p2.x),
  };
}

/**
 * A curve from one frame to another. It leaves from the trigger when the frame reported where it
 * is, and from the frame's edge otherwise. A link back along the same row, against the reading
 * direction, arcs over the frames between instead of crossing them.
 */
export function edgeBetween(
  from: FrameBox,
  to: FrameBox,
  hotspot?: Rect,
  dir: Direction = 'ltr'
): EdgeGeometry {
  const spot = hotspot && {
    x: clamp(hotspot.x, 0, from.width),
    y: clamp(hotspot.y, 0, from.height),
    width: Math.min(hotspot.width, from.width),
    height: Math.min(hotspot.height, from.height),
  };
  const separate = to.x >= from.x + from.width || to.x + to.width <= from.x;

  if (separate) {
    const rightward = to.x > from.x;
    const backward = dir === 'rtl' ? rightward : !rightward;
    if (backward && to.y === from.y) {
      const start = {
        x: from.x + (spot ? spot.x + spot.width / 2 : from.width / 2),
        y: from.y + (spot ? spot.y : 0),
      };
      const end = { x: to.x + to.width / 2, y: to.y };
      const lift = from.y - Math.max(140, Math.abs(end.x - start.x) * 0.2);
      return curve(start, { x: start.x, y: lift }, { x: end.x, y: lift }, end);
    }
    const start = spot
      ? {
          x: from.x + clamp(spot.x + (rightward ? spot.width : 0), 0, from.width),
          y: from.y + spot.y + spot.height / 2,
        }
      : { x: rightward ? from.x + from.width : from.x, y: from.y + from.height / 2 };
    const end = { x: rightward ? to.x : to.x + to.width, y: to.y + to.height / 2 };
    const pull = Math.max(80, Math.abs(end.x - start.x) / 2) * (rightward ? 1 : -1);
    return curve(start, { x: start.x + pull, y: start.y }, { x: end.x - pull, y: end.y }, end);
  }

  const down = to.y > from.y;
  const start = spot
    ? {
        x: from.x + spot.x + spot.width / 2,
        y: from.y + clamp(down ? spot.y + spot.height : spot.y, 0, from.height),
      }
    : { x: from.x + from.width / 2, y: down ? from.y + from.height : from.y };
  const end = { x: to.x + to.width / 2, y: down ? to.y : to.y + to.height };
  const pull = Math.max(80, Math.abs(end.y - start.y) / 2) * (down ? 1 : -1);
  return curve(start, { x: start.x, y: start.y + pull }, { x: end.x, y: end.y - pull }, end);
}

/** A filled arrowhead pointing along `angle`, with its tip at `tip`. */
export function arrowhead(tip: Point, angle: number, size: number): string {
  const spread = Math.PI / 7;
  const left = {
    x: tip.x - size * Math.cos(angle - spread),
    y: tip.y - size * Math.sin(angle - spread),
  };
  const right = {
    x: tip.x - size * Math.cos(angle + spread),
    y: tip.y - size * Math.sin(angle + spread),
  };
  return `M ${tip.x} ${tip.y} L ${left.x} ${left.y} L ${right.x} ${right.y} Z`;
}
