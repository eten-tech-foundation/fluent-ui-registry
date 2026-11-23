import { blocks, themeKeys } from './helpers/tokens';

/**
 * Keys the Fluent web app already maps in its own `@theme inline` block (src/index.css). If
 * bindings.css declared any of them, installing the tokens would repaint every legacy screen.
 * Update this list when the app's @theme block changes.
 */
const appThemeKeys = [
  '--font-sans',
  '--font-mono',
  '--font-serif',
  '--tracking-normal',
  '--tracking-tighter',
  '--tracking-tight',
  '--tracking-wide',
  '--tracking-wider',
  '--tracking-widest',
  '--letter-spacing',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--radius-xl',
  '--animate-accordion-down',
  '--animate-accordion-up',
  '--shadow-2xs',
  '--shadow-xs',
  '--shadow-sm',
  '--shadow',
  '--shadow-md',
  '--shadow-lg',
  '--shadow-xl',
  '--shadow-2xl',
  '--spacing',
  '--shadow-offset-y',
  '--shadow-offset-x',
  '--shadow-spread',
  '--shadow-blur',
  '--shadow-opacity',
  '--color-shadow-color',
  '--color-background',
  '--color-foreground',
  '--color-card',
  '--color-card-foreground',
  '--color-popover',
  '--color-popover-foreground',
  '--color-primary',
  '--color-primary-hover',
  '--color-primary-foreground',
  '--color-secondary',
  '--color-secondary-foreground',
  '--color-accent',
  '--color-accent-foreground',
  '--color-muted',
  '--color-muted-foreground',
  '--color-border',
  '--color-input',
  '--color-ring',
  '--color-destructive',
  '--color-destructive-foreground',
  '--color-hover',
  '--color-card-hover',
  '--color-popover-hover',
];

/** shadcn variable names. Fluent may only assign these inside a Fluent scope. */
const shadcnNames = [
  '--background',
  '--foreground',
  '--card',
  '--card-foreground',
  '--popover',
  '--popover-foreground',
  '--primary',
  '--primary-foreground',
  '--secondary',
  '--secondary-foreground',
  '--accent',
  '--accent-foreground',
  '--muted',
  '--muted-foreground',
  '--destructive',
  '--destructive-foreground',
  '--border',
  '--input',
  '--ring',
  '--radius',
  '--hover',
  '--card-hover',
  '--popover-hover',
  '--primary-hover',
  '--sidebar',
  '--sidebar-foreground',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
  '--sidebar-accent',
  '--sidebar-accent-foreground',
  '--sidebar-border',
  '--sidebar-ring',
  '--chart-1',
  '--chart-2',
  '--chart-3',
  '--chart-4',
  '--chart-5',
];

describe('theme collisions', () => {
  it('bindings.css declares none of the app @theme keys', () => {
    const keys = themeKeys('bindings.css');
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.filter(key => appThemeKeys.includes(key))).toEqual([]);
  });

  it('bindings.css only uses Fluent-specific color names', () => {
    const colorKeys = themeKeys('bindings.css').filter(key => key.startsWith('--color-'));
    const shadcnColorKeys = shadcnNames.map(name => `--color-${name.slice(2)}`);
    expect(colorKeys.filter(key => shadcnColorKeys.includes(key))).toEqual([]);
  });

  it.each(['primitives.css', 'brand.css', 'system.css', 'bindings.css'])(
    '%s assigns shadcn names only inside a fluent theme',
    file => {
      const leaks = blocks(file).flatMap(block =>
        [...block.decls.keys()]
          .filter(key => shadcnNames.includes(key))
          .filter(() => !block.selectors.every(s => s.startsWith("[data-theme~='fluent']")))
          .map(key => `${block.selectors.join(', ')} { ${key} }`)
      );
      expect(leaks).toEqual([]);
    }
  );

  it.each(['primitives.css', 'brand.css', 'system.css', 'bindings.css'])(
    '%s sets no element styles on :root or a bare .dark',
    file => {
      const leaks = blocks(file)
        .filter(block => block.selectors.some(s => s === ':root' || s === '.dark'))
        .flatMap(block => [...block.props].filter(prop => !prop.startsWith('--')));
      expect(leaks).toEqual([]);
    }
  );

  // A scope that names its mode keeps it on a page whose app toggles `.dark`.
  it('lets an explicit data-mode beat the app dark class', () => {
    const outranked = blocks('system.css')
      .flatMap(block => block.selectors)
      .filter(s => s.includes('.dark') && s.includes('[data-theme]'))
      .filter(s => !s.endsWith(':not([data-mode])'));
    expect(outranked).toEqual([]);
  });
});
