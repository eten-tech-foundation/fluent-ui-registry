import { sizeOf } from '@/components/prototype/define';
import { boxOf, layoutFlow, readCanvasId, unsortedRow } from '@/components/prototype/layout';
import { flows } from '@/prototypes/flows';

describe.each(flows.map(flow => [flow.id, flow] as const))('canvas layout of %s', (_, flow) => {
  const size = sizeOf(flow.device);
  const layout = layoutFlow(flow, size);

  it('is the same every time', () => {
    expect(layoutFlow(flow, size)).toEqual(layout);
  });

  it('places every screen exactly once', () => {
    expect(Object.keys(layout.frames).sort()).toEqual(Object.keys(flow.screens).sort());
    expect(new Set(layout.order).size).toBe(layout.order.length);
    expect(layout.order).toHaveLength(Object.keys(flow.screens).length);
  });

  it('keeps a shared screen at its first appearance', () => {
    for (const id of Object.keys(flow.screens)) {
      const first = flow.flows.find(candidate => candidate.steps.includes(id));
      if (first) expect(layout.frames[id]?.row, id).toBe(first.id);
    }
  });

  it('puts each overlay right after the screen it opens over', () => {
    for (const [id, screen] of Object.entries(flow.screens)) {
      if (!screen.presentation || !screen.over) continue;
      expect(layout.frames[id]?.row, id).toBe(layout.frames[screen.over]?.row);
      expect(layout.order.indexOf(id), id).toBeGreaterThan(layout.order.indexOf(screen.over));
    }
  });

  it('puts screens no flow mentions in the unsorted row', () => {
    const inFlows = new Set(flow.flows.flatMap(candidate => candidate.steps));
    for (const id of Object.keys(flow.screens)) {
      const over = flow.screens[id]?.over;
      if (!inFlows.has(id) && !(over && inFlows.has(over))) {
        expect(layout.frames[id]?.row, id).toBe(unsortedRow);
      }
    }
  });

  it('never moves a frame because of a link', () => {
    expect(layoutFlow({ ...flow, links: [] }, size).frames).toEqual(layout.frames);
  });

  it('draws each variant once, in a row right after the screen’s own row', () => {
    for (const [id, screen] of Object.entries(flow.screens)) {
      const boxes = layout.variants.filter(box => box.screen === id);
      expect(boxes.map(box => box.pin[screen.variants?.key ?? ''])).toEqual(
        screen.variants?.values.map(option => option.value) ?? []
      );
      if (!boxes.length) continue;
      const rowIds = layout.rows.map(row => row.id);
      const own = rowIds.indexOf(layout.frames[id]?.row ?? '');
      const variantsRow = rowIds.indexOf(`${id}~variants`);
      expect(variantsRow, id).toBeGreaterThan(own);
      expect(
        rowIds
          .slice(own + 1, variantsRow)
          .every(row => layout.rows.find(r => r.id === row)?.variantsOf),
        id
      ).toBe(true);
    }
  });

  it('finds every variant by its own id, and reads back its screen and state', () => {
    for (const variant of layout.variants) {
      expect(boxOf(layout, variant.id)).toBe(variant);
      expect(readCanvasId(flow, variant.id)).toEqual({ screen: variant.screen, pin: variant.pin });
    }
    for (const id of Object.keys(flow.screens))
      expect(readCanvasId(flow, id)).toEqual({ screen: id });
    expect(readCanvasId(flow, 'no-such-screen')).toBeNull();
    expect(readCanvasId(flow, `${flow.initialScreen}~no-such-value`)).toBeNull();
  });

  it('keeps rows, their labels, and the stickies under them from overlapping', () => {
    const rowIds = layout.rows.map(row => row.id);
    const boxes = [...Object.values(layout.frames), ...layout.variants];
    for (let index = 1; index < rowIds.length; index++) {
      const above = boxes.filter(box => box.row === rowIds[index - 1]);
      const bottom = Math.max(
        ...above.map(box => box.y + box.height + (layout.noteStacks[box.id] ?? 0))
      );
      const labelTop = layout.rows[index]!.y - layout.labels.row;
      expect(labelTop).toBeGreaterThan(bottom);
    }
  });

  it('leaves a long sticky more room than a short one', () => {
    const on = flow.flows[0]!.steps[0]!;
    const withNote = (text: string) =>
      layoutFlow(
        { ...flow, notes: [{ on, kind: 'note', by: 'Test', date: '2026-12-18', text }] },
        size
      );
    const short = withNote('Short.');
    const long = withNote('A sticky that runs on for a while. '.repeat(12));
    expect(long.noteStacks[on]).toBeGreaterThan(short.noteStacks[on]!);
    expect(long.bounds.height).toBeGreaterThan(short.bounds.height);
  });

  it('mirrors for right-to-left', () => {
    const rtl = layoutFlow(flow, { ...size, dir: 'rtl' });
    const right = Math.max(
      ...[...Object.values(layout.frames), ...layout.variants].map(box => box.x + box.width)
    );
    for (const [id, box] of Object.entries(layout.frames)) {
      expect(rtl.frames[id]?.x, id).toBe(right - box.x - box.width);
      expect(rtl.frames[id]?.y, id).toBe(box.y);
    }
    layout.variants.forEach((box, index) => {
      expect(rtl.variants[index]?.x, box.id).toBe(right - box.x - box.width);
    });
  });
});
