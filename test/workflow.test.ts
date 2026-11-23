import { differenceCiede2000 } from 'culori';

import { coverColors, coverShader } from '@/registry/web/lib/cover-art';
import {
  fillsTotal,
  isComplete,
  ringFills,
  ringFillsOf,
  stageOf,
  statusOrder,
} from '@/registry/web/lib/workflow';

import { modeVars, resolveColor } from './helpers/tokens';

describe('ringFills', () => {
  it.each([
    ['not_started', [0, 0, 0, 0]],
    ['peer_check', [1, 0, 0, 0]],
    ['community_review', [1, 1, 0, 0]],
    ['linguist_check', [1, 1, 1, 0]],
    ['theological_check', [1, 1, 1, 1 / 3]],
    ['consultant_check', [1, 1, 1, 2 / 3]],
    ['complete', [1, 1, 1, 1]],
  ] as const)('%s', (status, expected) => {
    ringFills({ status }).forEach((fill, i) => expect(fill).toBeCloseTo(expected[i]));
  });

  it('fills drafting by verses done', () => {
    expect(ringFills({ status: 'draft', versesDone: 5, totalVerses: 11 })[0]).toBeCloseTo(5 / 11);
    expect(ringFills({ status: 'draft' })[0]).toBe(0);
    expect(ringFills({ status: 'draft', versesDone: 14, totalVerses: 11 })[0]).toBe(1);
  });

  it('ignores verses once a unit is past drafting', () => {
    expect(ringFills({ status: 'peer_check', versesDone: 2, totalVerses: 11 })[0]).toBe(1);
  });
});

describe('ringFillsOf', () => {
  it('averages units, and is empty with none', () => {
    expect(ringFillsOf([])).toEqual([0, 0, 0, 0]);
    expect(
      ringFillsOf([{ status: 'complete' }, { status: 'peer_check' }, { status: 'not_started' }])
    ).toEqual([2 / 3, 1 / 3, 1 / 3, 1 / 3]);
  });

  it('never fills a stage past the one before it', () => {
    const units = statusOrder.map(status => ({ status, versesDone: 3, totalVerses: 7 }));
    for (let i = 0; i < units.length; i++) {
      const fills = ringFillsOf(units.slice(i));
      for (let s = 1; s < 4; s++) expect(fills[s]).toBeLessThanOrEqual(fills[s - 1]);
    }
  });

  it('is complete only when every unit is', () => {
    expect(isComplete(ringFillsOf([{ status: 'complete' }, { status: 'complete' }]))).toBe(true);
    expect(isComplete(ringFillsOf([{ status: 'complete' }, { status: 'consultant_check' }]))).toBe(
      false
    );
    expect(fillsTotal([1, 1, 0.5, 0])).toBeCloseTo(0.625);
  });
});

describe('stageOf', () => {
  it('shows the three advanced checks as one stage', () => {
    expect(
      (['linguist_check', 'theological_check', 'consultant_check'] as const).map(stageOf)
    ).toEqual(['advanced', 'advanced', 'advanced']);
    expect(stageOf('draft')).toBe('drafting');
  });
});

describe('cover art colors', () => {
  const canvas = (name: string) => resolveColor(modeVars('canvas'), name, 'dark');

  it('match the canvas surfaces and the blue ramp', () => {
    const night = coverColors('night');
    const surface = coverColors('surface');
    const pairs: [string, string][] = [
      [night.ground, '--sys-surface-sunken'],
      [night.tone, '--sys-surface-default'],
      [surface.ground, '--sys-surface-default'],
      [surface.tone, '--sys-surface-highlight'],
      ...night.status.map((hex, i): [string, string] => [hex, `--blue-${900 - i * 100}`]),
      [coverColors('surface', true).ground, '--blue-900'],
      [coverColors('night', true).ground, '--blue-900'],
    ];
    for (const [hex, token] of pairs) {
      expect(differenceCiede2000()(hex, canvas(token)), `${hex} vs ${token}`).toBeLessThan(1);
    }
  });
});

describe('cover shader', () => {
  const colors = coverColors('surface');

  it('is the same for the same passage and progress', () => {
    const input = { seed: 'Mark:14:2', progress: 0.6, style: 'mist' as const };
    expect(coverShader(input, colors)).toEqual(coverShader(input, colors));
  });

  it('starts on the ground and grows bluer with progress', () => {
    const blue = (hex: string) => parseInt(hex.slice(5, 7), 16) - parseInt(hex.slice(1, 3), 16);
    const spots = (progress: number) =>
      coverShader({ seed: 'Mark:14:2', progress, style: 'dawn' }, colors).colors;
    expect(spots(0.3)[0]).toBe(colors.ground);
    expect(blue(spots(1).at(-1)!)).toBeGreaterThan(blue(spots(0.3).at(-1)!));
  });
});
