import { edgeBetween } from '@/components/prototype/canvas/geometry';
import type { FrameBox } from '@/components/prototype/layout';

const box = (id: string, x: number, y = 0): FrameBox => ({
  id,
  x,
  y,
  width: 400,
  height: 900,
  row: 'main',
});
const left = box('left', 0);
const right = box('right', 600);

describe('canvas edges', () => {
  it('runs straight along the reading direction', () => {
    expect(edgeBetween(left, right).start).toEqual({ x: 400, y: 450 });
    expect(edgeBetween(right, left, undefined, 'rtl').start).toEqual({ x: 600, y: 450 });
  });

  it('arcs over the row for a link against the reading direction', () => {
    expect(edgeBetween(right, left).start.y).toBe(0);
    expect(edgeBetween(left, right, undefined, 'rtl').start.y).toBe(0);
  });

  it('leaves from the trigger when the frame reported one', () => {
    const hotspot = { x: 100, y: 200, width: 80, height: 40 };
    expect(edgeBetween(left, right, hotspot).start).toEqual({ x: 180, y: 220 });
  });
});
