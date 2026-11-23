import { differenceCiede2000, type Oklch, wcagContrast } from 'culori';

import {
  type CategoryColor,
  categoryColors,
  catChipStyle,
  catDotStyle,
} from '@/registry/web/lib/category-colors';

import {
  blocks,
  evaluateColor,
  type Mode,
  modeVars,
  resolveColor,
  schemeFor,
} from './helpers/tokens';

/** Category and status colors sit over neutral surfaces; accent mode doesn't show them. */
const modes: Mode[] = ['hardware', 'canvas'];
const AA = 4.5;

function color(mode: Mode, name: string): Oklch {
  return resolveColor(modeVars(mode), name, schemeFor[mode]);
}

function evaluate(mode: Mode, value: unknown): Oklch {
  return evaluateColor(modeVars(mode), String(value), schemeFor[mode]);
}

describe('category colors', () => {
  it('defines a system hue for every category', () => {
    const declared = new Set(blocks('system.css').flatMap(block => [...block.decls.keys()]));
    expect(categoryColors.filter(c => !declared.has(`--sys-cat-${c}`))).toEqual([]);
  });

  it('dots use the solid hue', () => {
    expect(catDotStyle('blue')).toEqual({ backgroundColor: 'var(--sys-cat-blue)' });
  });

  describe.each(modes)('%s chips', mode => {
    it.each(categoryColors)('%s label meets AA on its fill', c => {
      const style = catChipStyle(c);
      const label = evaluate(mode, style.color);
      const fill = evaluate(mode, style.backgroundColor);
      expect(wcagContrast(label, fill)).toBeGreaterThanOrEqual(AA);
    });
  });

  // Dots sit beside their name, so they only have to show on the page and stay apart.
  describe.each(modes)('%s dots', mode => {
    it.each(categoryColors)('%s shows on the page', c => {
      expect(
        wcagContrast(color(mode, `--sys-cat-${c}`), color(mode, '--sys-bg-default'))
      ).toBeGreaterThanOrEqual(1.2);
    });
  });

  it('every pair of hues stays apart', () => {
    const delta = differenceCiede2000();
    const close: string[] = [];
    categoryColors.forEach((a: CategoryColor, i) => {
      for (const b of categoryColors.slice(i + 1)) {
        const d = delta(color('hardware', `--sys-cat-${a}`), color('hardware', `--sys-cat-${b}`));
        if (d < 10) close.push(`${a}/${b}: ${d.toFixed(1)}`);
      }
    });
    expect(close).toEqual([]);
  });
});
