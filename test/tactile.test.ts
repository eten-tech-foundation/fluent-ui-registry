import { blocks, modeVars } from './helpers/tokens';

describe('Tactile controls', () => {
  it('stay raised in hardware and go flat in canvas and accent', () => {
    expect(modeVars('hardware').get('--tactile-flat')).toBe('initial');
    expect(modeVars('canvas').get('--tactile-flat')).toBe('0 0 #0000');
    expect(modeVars('accent').get('--tactile-flat')).toBe('0 0 #0000');
  });

  it('fall back to the soft, inset, and rim shadows when not flat', () => {
    const decls = new Map(blocks('system.css').flatMap(block => [...block.decls]));
    expect(decls.get('--sys-elevation-tactile')).toBe(
      'var(--tactile-flat, var(--sys-elevation-soft))'
    );
    expect(decls.get('--sys-elevation-tactile-pressed')).toBe(
      'var(--tactile-flat, var(--sys-elevation-inset))'
    );
    expect(decls.get('--sys-elevation-tactile-rim')).toMatch(/^var\(--tactile-flat, /);
  });
});
