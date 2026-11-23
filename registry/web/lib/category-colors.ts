import type { CSSProperties } from 'react';

export type CategoryColor =
  'gray' | 'red' | 'orange' | 'amber' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink';

export const categoryColors: readonly CategoryColor[] = [
  'gray',
  'red',
  'orange',
  'amber',
  'yellow',
  'green',
  'blue',
  'purple',
  'pink',
];

/*
 * Chips mix in OKLCH toward the page and text colors of the mode, with their chroma removed so the
 * category hue is the only hue in the result. The weights are tuned so every label clears AA on its
 * fill in hardware and canvas.
 */
const paper = 'oklch(from var(--sys-bg-default) l 0 none)';
const ink = 'oklch(from var(--sys-fg-primary) l 0 none)';

/** Fill, label, and hairline colors for a category chip. Bring your own shape, border width, and type. */
export function catChipStyle(color: CategoryColor): CSSProperties {
  const hue = `var(--sys-cat-${color})`;
  return {
    backgroundColor: `color-mix(in oklch, ${hue} var(--alpha-32), ${paper})`,
    borderColor: `color-mix(in oklch, ${hue} var(--alpha-48), ${paper})`,
    color: `color-mix(in oklch, ${hue} var(--alpha-48), ${ink})`,
  };
}

/** The solid hue, for a dot, a swatch, or a chart series. Always pair it with a text label. */
export function catDotStyle(color: CategoryColor): CSSProperties {
  return { backgroundColor: `var(--sys-cat-${color})` };
}
