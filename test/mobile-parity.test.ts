import { differenceCiede2000 } from 'culori';

import {
  blocks,
  evaluateColor,
  type Mode,
  modeVars,
  resolveColor,
  schemeFor,
  themeKeys,
} from './helpers/tokens';

/**
 * Fluent Mobile's color roles, per mode, for the roles the web shares. Leave a mode out where the
 * web deliberately differs: hardware primary ink is darker, so category chip labels clear AA. Update
 * this table when the mobile roles change.
 */
const mobileRoles: Record<string, Partial<Record<Mode, string>>> = {
  '--sys-bg-default': {
    canvas: 'var(--black)',
    hardware: 'var(--bone-50)',
    accent: 'var(--blue-700)',
  },
  '--sys-surface-default': {
    canvas: 'var(--bone-900)',
    hardware: 'var(--bone-100)',
    accent: 'var(--blue-600)',
  },
  '--sys-surface-highlight': {
    canvas: 'var(--bone-800)',
    hardware: 'var(--bone-50)',
    accent: 'var(--blue-500)',
  },
  '--sys-surface-sunken': {
    canvas: 'var(--bone-950)',
    hardware: 'var(--bone-200)',
    accent: 'var(--blue-800)',
  },
  '--sys-surface-inverse': {
    canvas: 'var(--bone-100)',
    hardware: 'var(--bone-900)',
    accent: 'var(--bone-100)',
  },
  '--sys-surface-inverse-muted': {
    canvas: 'var(--bone-600)',
    hardware: 'var(--bone-700)',
    accent: 'var(--blue-400)',
  },
  '--sys-fg-primary': { canvas: 'var(--bone-100)', accent: 'var(--white)' },
  '--sys-fg-secondary': {
    canvas: 'var(--bone-400)',
    hardware: 'var(--bone-700)',
    accent: 'var(--blue-100)',
  },
  '--sys-fg-inactive': {
    canvas: 'var(--bone-900)',
    hardware: 'var(--bone-300)',
    accent: 'var(--blue-600)',
  },
  '--sys-fg-on-inverse': {
    canvas: 'var(--black)',
    hardware: 'var(--bone-100)',
    accent: 'var(--blue-900)',
  },
  '--sys-fg-on-accent': {
    canvas: 'var(--white)',
    hardware: 'var(--white)',
    accent: 'var(--blue-800)',
  },
  '--sys-accent-primary': {
    canvas: 'var(--blue-700)',
    hardware: 'var(--blue-700)',
    accent: 'var(--bone-100)',
  },
  '--sys-border-highlight': {
    canvas: 'var(--bone-800)',
    hardware: 'var(--white)',
    accent: 'var(--blue-500)',
  },
  '--sys-border-shadow': {
    canvas: 'var(--black)',
    hardware: 'var(--bone-400)',
    accent: 'var(--blue-900)',
  },
  '--sys-border-rim': {
    canvas: 'var(--bone-900)',
    hardware: 'var(--bone-400)',
    accent: 'var(--blue-400)',
  },
  // Figma moved the comment color to cat amber on both apps; mobile still draws yellow 400.
  '--sys-accent-comment': {
    canvas: 'var(--cat-amber)',
    hardware: 'var(--cat-amber)',
    accent: 'var(--cat-amber)',
  },
};

/** Mobile's record reds. The web mixes them from the red hue, so they only need to land close. */
const mobileRecord: Record<Mode, string> = {
  hardware: 'oklch(0.5793 0.2262 26.21)',
  canvas: 'oklch(0.6596 0.2169 26.2)',
  accent: 'oklch(0.8007 0.11 26.6)',
};

/** Every role in Fluent Mobile's roles collection, by its mobile name. */
const mobileRoleNames = [
  'bg/default',
  'bg/clear',
  'surface/highlight',
  'surface/default',
  'surface/inverse',
  'surface/inverse-muted',
  'surface/sunken',
  'fg/primary',
  'fg/secondary',
  'fg/inactive',
  'fg/on-inverse',
  'fg/on-accent',
  'border/highlight',
  'border/shadow',
  'border/rim',
  'shadow/cast',
  'shadow/float',
  'shadow/edge',
  'shadow/dish',
  'accent/primary',
  'accent/record',
  'accent/comment',
];

/** Roles the web adds because desktop screens need them and mobile has no equivalent. */
const webOnlyRoleNames = ['border/subtle', 'surface/raised'];

/** Roles Figma adds for both apps that mobile hasn't picked up yet. */
const sharedRoleNames = [
  'progress/draft',
  'progress/review',
  'progress/check',
  'progress/complete',
];

const delta = differenceCiede2000();

describe('Fluent Mobile parity', () => {
  it('names every mobile role the same way', () => {
    const declared = new Set(blocks('system.css').flatMap(block => [...block.decls.keys()]));
    const missing = mobileRoleNames
      .map(name => `--sys-${name.replace('/', '-')}`)
      .filter(token => !declared.has(token));
    expect(missing).toEqual([]);
  });

  it('declares no system role beyond mobile roles and the listed web roles', () => {
    const roles = new Set(
      [...mobileRoleNames, ...webOnlyRoleNames, ...sharedRoleNames].map(
        name => `--sys-${name.replace('/', '-')}`
      )
    );
    const scales = /^--sys-(cat|stage|elevation)-/;
    const extra = [...new Set(blocks('system.css').flatMap(block => [...block.decls.keys()]))]
      .filter(token => token.startsWith('--sys-'))
      .filter(token => !roles.has(token) && !scales.test(token));
    expect(extra).toEqual([]);
  });

  it('binds no color utility beyond mobile roles, web roles, tones, stages, and phases', () => {
    const roles = new Set(
      [...mobileRoleNames, ...webOnlyRoleNames, ...sharedRoleNames].map(
        name => `--color-${name.replace('/', '-')}`
      )
    );
    const extra = themeKeys('bindings.css')
      .filter(key => key.startsWith('--color-'))
      .filter(key => !roles.has(key) && !/^--color-(tone|stage|phase)\b/.test(key));
    expect(extra).toEqual([]);
  });

  it('exposes every mobile color role as a utility', () => {
    const keys = new Set(themeKeys('bindings.css'));
    const missing = mobileRoleNames
      .filter(name => !name.startsWith('shadow/'))
      .map(name => `--color-${name.replace('/', '-')}`)
      .filter(key => !keys.has(key));
    expect(missing).toEqual([]);
  });

  const cases = Object.entries(mobileRoles).flatMap(([role, modes]) =>
    Object.entries(modes).map(([mode, value]) => [role, mode as Mode, value] as const)
  );

  it.each(cases)('%s in %s matches mobile', (role, mode, value) => {
    const vars = modeVars(mode);
    const web = resolveColor(vars, role, schemeFor[mode]);
    const mobile = evaluateColor(vars, value, schemeFor[mode]);
    expect(delta(web, mobile)).toBeLessThan(0.5);
  });

  it.each(Object.keys(mobileRecord) as Mode[])('record in %s lands close to mobile', mode => {
    const vars = modeVars(mode);
    const web = resolveColor(vars, '--sys-accent-record', schemeFor[mode]);
    const mobile = evaluateColor(vars, mobileRecord[mode], schemeFor[mode]);
    expect(delta(web, mobile)).toBeLessThan(4);
  });
});
