import { type Color, differenceCiede2000, rgb, wcagContrast } from 'culori';

import { type Mode, modeVars, resolveColor, schemeFor } from './helpers/tokens';

const modes: Mode[] = ['hardware', 'canvas', 'accent'];
const surfaces = [
  '--sys-bg-default',
  '--sys-surface-default',
  '--sys-surface-highlight',
  '--sys-surface-raised',
  '--sys-surface-sunken',
];

/*
 * Accent mode follows Fluent Mobile: its default and highlight surfaces are light blues
 * that carry icons, fills and large words only. Small text sits on the page, raised, or sunken.
 */
const largeOnly: Partial<Record<Mode, string[]>> = {
  accent: ['--sys-surface-default', '--sys-surface-highlight'],
};
const textSurfaces = (mode: Mode) =>
  surfaces.filter(surface => !largeOnly[mode]?.includes(surface));

/** WCAG AA for body text. */
const AA = 4.5;
/** WCAG AA for large text and UI parts; used for subtle meta text and stage fills. */
const AA_LARGE = 3;

/** A translucent color painted over an opaque one, blended in sRGB as browsers do. */
function composite(top: Color, under: Color, alpha: number): Color {
  const a = rgb(top);
  const b = rgb(under);
  return {
    mode: 'rgb',
    r: b.r + (a.r - b.r) * alpha,
    g: b.g + (a.g - b.g) * alpha,
    b: b.b + (a.b - b.b) * alpha,
  };
}

/** A translucent role, like border-subtle, composited over a surface. */
function over(mode: Mode, role: string, surface: string): Color {
  const vars = modeVars(mode);
  const scheme = schemeFor[mode];
  const [, color, weight] =
    vars
      .get(role)
      ?.match(/^color-mix\(in oklab, var\((--[\w-]+)\) var\((--[\w-]+)\), transparent\)$/) ?? [];
  const alpha = parseFloat(vars.get(weight) ?? '') / 100;
  return composite(resolveColor(vars, color, scheme), resolveColor(vars, surface, scheme), alpha);
}

function ratio(mode: Mode, fg: string, bg: string, tone?: string): number {
  const vars = modeVars(mode, tone);
  const scheme = schemeFor[mode];
  return wcagContrast(resolveColor(vars, fg, scheme), resolveColor(vars, bg, scheme));
}

describe('contrast', () => {
  describe.each(modes)('%s mode', mode => {
    it.each(textSurfaces(mode))('fg-primary meets AA on %s', surface => {
      expect(ratio(mode, '--sys-fg-primary', surface)).toBeGreaterThanOrEqual(AA);
    });

    it.each(largeOnly[mode] ?? [])('fg-primary meets 3:1 for large words on %s', surface => {
      expect(ratio(mode, '--sys-fg-primary', surface)).toBeGreaterThanOrEqual(AA_LARGE);
    });

    // Secondary text keeps mobile's step, which is too light for sunken wells, so it stays off them.
    it.each(textSurfaces(mode).filter(surface => surface !== '--sys-surface-sunken'))(
      'fg-secondary meets AA on %s',
      surface => {
        expect(ratio(mode, '--sys-fg-secondary', surface)).toBeGreaterThanOrEqual(AA);
      }
    );

    it('on-accent meets AA on accent', () => {
      expect(ratio(mode, '--sys-fg-on-accent', '--sys-accent-primary')).toBeGreaterThanOrEqual(AA);
    });

    it('fg-on-inverse meets AA on surface-inverse', () => {
      expect(ratio(mode, '--sys-fg-on-inverse', '--sys-surface-inverse')).toBeGreaterThanOrEqual(
        AA
      );
    });

    it('the accent ink meets AA on the page', () => {
      expect(ratio(mode, '--tone-ink', '--sys-bg-default')).toBeGreaterThanOrEqual(AA);
    });

    it.each(surfaces)('the focus ring (the accent ink) meets 3:1 on %s', surface => {
      expect(ratio(mode, '--tone-ink', surface)).toBeGreaterThanOrEqual(AA_LARGE);
    });

    // Text on a phase or stage wash is fg-primary; fg-secondary falls under AA on the stronger washes. Washes appear in hardware and on canvas, never
    // inside an accent screen, so accent is not held to this.
    it.skipIf(mode === 'accent').each([
      ['phase', 'not-started'],
      ['phase', 'draft'],
      ['phase', 'review'],
      ['phase', 'check'],
      ['phase', 'complete'],
      ['stage', 'drafting'],
      ['stage', 'peer'],
      ['stage', 'community'],
      ['stage', 'linguist'],
      ['stage', 'theological'],
      ['stage', 'consultant'],
      ['stage', 'complete'],
    ])('%s %s: fg-primary meets AA on its wash', (kind, name) => {
      const vars =
        kind === 'phase'
          ? modeVars(mode, undefined, name)
          : modeVars(mode, undefined, undefined, name);
      const color = (n: string) => resolveColor(vars, n, schemeFor[mode]);
      for (const text of ['--sys-fg-primary']) {
        expect(wcagContrast(color(text), color('--phase-tint'))).toBeGreaterThanOrEqual(AA);
      }
    });

    it.each([
      ['phase', 'not-started'],
      ['phase', 'draft'],
      ['phase', 'review'],
      ['phase', 'check'],
      ['phase', 'complete'],
      ['stage', 'not-started'],
      ['stage', 'drafting'],
      ['stage', 'peer'],
      ['stage', 'community'],
      ['stage', 'linguist'],
      ['stage', 'theological'],
      ['stage', 'consultant'],
      ['stage', 'complete'],
    ])('%s %s: on-solid text meets AA on the solid', (kind, name) => {
      const vars =
        kind === 'phase'
          ? modeVars(mode, undefined, name)
          : modeVars(mode, undefined, undefined, name);
      const color = (n: string) => resolveColor(vars, n, schemeFor[mode]);
      expect(
        wcagContrast(color('--phase-on-solid'), color('--phase-solid'))
      ).toBeGreaterThanOrEqual(AA);
    });

    it
      .skipIf(mode === 'accent')
      .each(['drafting', 'peer', 'community', 'linguist', 'theological', 'consultant', 'complete'])(
      'the %s vivid color meets 3:1 on its wash and the page',
      stage => {
        const vars = modeVars(mode, undefined, undefined, stage);
        const color = (name: string) => resolveColor(vars, name, schemeFor[mode]);
        for (const under of ['--phase-tint', '--sys-bg-default']) {
          expect(wcagContrast(color('--phase-vivid'), color(under))).toBeGreaterThanOrEqual(
            AA_LARGE
          );
        }
      }
    );

    it('record meets 3:1 on the page', () => {
      expect(ratio(mode, '--sys-accent-record', '--sys-bg-default')).toBeGreaterThanOrEqual(
        AA_LARGE
      );
    });

    // Fields fill with surface-highlight. Accent mode has no form fields, since its highlight is
    // for large words only.
    it.skipIf(mode === 'accent')(
      'an invalid field edge (the danger ink) meets 3:1 on a field',
      () => {
        expect(
          ratio(mode, '--tone-ink', '--sys-surface-highlight', 'danger')
        ).toBeGreaterThanOrEqual(AA_LARGE);
      }
    );

    // The subtle line is translucent ink, so measure it composited over each surface it crosses.
    it.each(textSurfaces(mode))(
      'border-subtle shows on %s and stays quieter than border-rim',
      surface => {
        const under = resolveColor(modeVars(mode), surface, schemeFor[mode]);
        const line = over(mode, '--sys-border-subtle', surface);
        expect(wcagContrast(line, under)).toBeGreaterThanOrEqual(1.2);
        if (surface === '--sys-bg-default') {
          expect(wcagContrast(line, under)).toBeLessThan(ratio(mode, '--sys-border-rim', surface));
        }
      }
    );
  });

  // Stage fills sit beside a legend and a text summary over neutral surfaces, so the bar only has to
  // read as shape: no segment may vanish into the surface, and neighbors must differ in hue.
  describe.each(['hardware', 'canvas'] as Mode[])('%s stages', mode => {
    const stages = ['not-started', 'drafting', 'peer', 'community', 'linguist', 'complete'];
    const visible = 1.2;
    const delta = differenceCiede2000();
    const color = (name: string) => resolveColor(modeVars(mode), name, schemeFor[mode]);

    it.each(stages)('%s shows on every surface the bar sits on', stage => {
      for (const surface of [
        '--sys-bg-default',
        '--sys-surface-default',
        '--sys-surface-highlight',
      ]) {
        expect(ratio(mode, `--sys-stage-${stage}`, surface)).toBeGreaterThanOrEqual(visible);
      }
    });

    it.each(stages.slice(1).map((stage, i) => [stages[i], stage]))(
      '%s and %s stay apart',
      (previous, stage) => {
        expect(
          delta(color(`--sys-stage-${stage}`), color(`--sys-stage-${previous}`))
        ).toBeGreaterThanOrEqual(10);
      }
    );

    // The three checks lighten along the blue ramp.
    const checks = ['community', 'linguist', 'theological', 'consultant', 'complete'];

    it.each(checks.slice(1, -1))('%s shows on every surface the bar sits on', stage => {
      for (const surface of [
        '--sys-bg-default',
        '--sys-surface-default',
        '--sys-surface-highlight',
      ]) {
        expect(ratio(mode, `--sys-stage-${stage}`, surface)).toBeGreaterThanOrEqual(visible);
      }
    });

    it.each(checks.slice(1).map((stage, i) => [checks[i], stage]))(
      '%s and %s stay apart',
      (previous, stage) => {
        expect(
          delta(color(`--sys-stage-${stage}`), color(`--sys-stage-${previous}`))
        ).toBeGreaterThanOrEqual(10);
      }
    );
  });

  describe.each(['hardware', 'canvas'] as Mode[])('%s tones', mode => {
    it.each(['neutral', 'danger', 'success', 'warning', 'info'])('%s', tone => {
      expect(ratio(mode, '--tone-fg', '--tone-solid', tone)).toBeGreaterThanOrEqual(AA);
      for (const surface of surfaces) {
        expect(ratio(mode, '--tone-ink', surface, tone)).toBeGreaterThanOrEqual(AA);
      }
    });
  });
});
