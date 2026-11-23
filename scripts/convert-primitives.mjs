#!/usr/bin/env node
/**
 * Prints the color ramps for registry/web/tokens/primitives.css as oklch.
 * Bone, blue, and red match fluent-mobile `src/theme/nextPrimitives.ts`; keep them in sync.
 * Green and amber are web-only status ramps.
 *
 * Usage: pnpm tokens:convert
 */
import { formatCss, oklch } from 'culori';

export const ramps = {
  bone: {
    50: '#EFEFE9',
    100: '#E6E5DD',
    200: '#D2D1CA',
    300: '#BFBEB7',
    400: '#ACABA5',
    500: '#93928D',
    600: '#7B7A76',
    700: '#5E5E5A',
    800: '#40403D',
    900: '#2C2B29',
    950: '#121211',
  },
  blue: {
    50: '#E6EFFE',
    100: '#D7E5FE',
    200: '#B9D2FD',
    300: '#9BBEFC',
    400: '#7DAAFC',
    500: '#538EFB',
    600: '#2A70F4',
    700: '#0B50D0',
    800: '#043692',
    900: '#022468',
    950: '#000E33',
  },
  red: {
    50: '#FEE9E6',
    100: '#FEDBD7',
    200: '#FDBFB8',
    300: '#FDA298',
    400: '#FC8177',
    500: '#FB4744',
    600: '#E11825',
    700: '#AF101A',
    800: '#7A080F',
    900: '#570407',
    950: '#290102',
  },
  green: {
    50: '#E7F6EC',
    100: '#CFEED9',
    200: '#A3DDB6',
    300: '#74C993',
    400: '#47B272',
    500: '#23975A',
    600: '#117C48',
    700: '#0B6239',
    800: '#07472A',
    900: '#043019',
    950: '#021A0D',
  },
  amber: {
    50: '#FFF6DD',
    100: '#FFEDB8',
    200: '#FFDE85',
    300: '#FFCC4D',
    400: '#FFC21A',
    500: '#F2B000',
    600: '#CC8F00',
    700: '#A06E00',
    800: '#734E00',
    900: '#4D3300',
    950: '#2B1C00',
  },
};

function toOklch(hex) {
  const { l, c, h } = oklch(hex);
  const round = (n, d) => Number((n ?? 0).toFixed(d));
  return formatCss({ mode: 'oklch', l: round(l, 4), c: round(c, 4), h: round(h, 2) });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [name, steps] of Object.entries(ramps)) {
    for (const [step, hex] of Object.entries(steps)) {
      console.log(`    --${name}-${step}: ${toOklch(hex)};`);
    }
    console.log('');
  }
}
