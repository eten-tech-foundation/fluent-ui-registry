import { readFileSync } from 'node:fs';
import path from 'node:path';

import { type Oklch, oklab, oklch } from 'culori';
import postcss, { type Rule } from 'postcss';

export const tokensDir = path.resolve(__dirname, '../../registry/web/tokens');

export function readToken(file: string): string {
  return readFileSync(path.join(tokensDir, file), 'utf8');
}

export interface DeclBlock {
  selectors: string[];
  /** Custom properties declared directly in the rule. */
  decls: Map<string, string>;
  /** Every property name declared directly in the rule. */
  props: Set<string>;
}

/** Every rule in a token file with its declarations, in source order. */
export function blocks(file: string): DeclBlock[] {
  const root = postcss.parse(readToken(file));
  const out: DeclBlock[] = [];
  root.walkRules((rule: Rule) => {
    const decls = new Map<string, string>();
    const props = new Set<string>();
    rule.each(node => {
      if (node.type !== 'decl') return;
      props.add(node.prop);
      if (node.prop.startsWith('--')) decls.set(node.prop, node.value);
    });
    out.push({ selectors: rule.selectors.map(s => s.replace(/"/g, "'")), decls, props });
  });
  return out;
}

/** Keys declared in the `@theme` block of a CSS file. */
export function themeKeys(file: string): string[] {
  const root = postcss.parse(readToken(file));
  const keys: string[] = [];
  root.walkAtRules('theme', rule => {
    rule.each(node => {
      if (node.type === 'decl') keys.push(node.prop);
    });
  });
  return keys;
}

export type Mode = 'hardware' | 'canvas' | 'accent';

const modeSelector: Record<Mode, string> = {
  hardware: "[data-mode='hardware']",
  canvas: "[data-mode='canvas']",
  accent: "[data-mode='accent']",
};

/**
 * The custom properties an element in `mode` (optionally with a tone) ends up with, before var()
 * resolution. Mirrors the cascade order of the token files.
 */
export function modeVars(mode: Mode, tone?: string): Map<string, string> {
  const vars = new Map<string, string>();
  const files = ['primitives.css', 'brand.css', 'system.css'];
  const applies = (selectors: string[]) =>
    selectors.some(
      s =>
        s === ':root' ||
        s === '[data-theme]' ||
        s === '[data-mode]' ||
        s === modeSelector[mode] ||
        (tone !== undefined && s === `[data-tone='${tone}']`)
    );
  for (const file of files) {
    for (const block of blocks(file)) {
      if (!applies(block.selectors)) continue;
      for (const [k, v] of block.decls) vars.set(k, v);
    }
  }
  return vars;
}

/** Resolve var() and light-dark() down to a literal color string. */
export function resolve(vars: Map<string, string>, name: string, scheme: 'light' | 'dark'): string {
  const seen = new Set<string>();
  const walk = (value: string): string => {
    let out = value.trim();
    const ld = out.match(/^light-dark\((.+)\)$/);
    if (ld) {
      const [light, dark] = splitTopLevel(ld[1]);
      out = scheme === 'light' ? light : dark;
    }
    const ref = out.match(/^var\((--[\w-]+)\)$/);
    if (ref) {
      if (seen.has(ref[1])) throw new Error(`cycle at ${ref[1]}`);
      seen.add(ref[1]);
      const next = vars.get(ref[1]);
      if (next === undefined) throw new Error(`undefined ${ref[1]}`);
      return walk(next);
    }
    return out;
  };
  const start = vars.get(name);
  if (start === undefined) throw new Error(`undefined ${name}`);
  return walk(start);
}

/** Resolve a token all the way to a color, evaluating the color-mix forms the tokens use. */
export function resolveColor(
  vars: Map<string, string>,
  name: string,
  scheme: 'light' | 'dark'
): Oklch {
  return evaluateColor(vars, resolve(vars, name, scheme), scheme);
}

/**
 * Evaluate a color the way a browser would, for the forms the tokens and helpers write:
 * `var()`, `oklch(from <color> l 0 none)`, `color-mix(in oklch, <color> <weight>, <color>)`, and
 * `color-mix(in oklab, <color> <weight>, <color>)` between two opaque colors.
 */
export function evaluateColor(
  vars: Map<string, string>,
  value: string,
  scheme: 'light' | 'dark'
): Oklch {
  const input = value.trim().replace(/\s+/g, ' ');
  const ref = input.match(/^var\((--[\w-]+)\)$/);
  if (ref) return resolveColor(vars, ref[1], scheme);

  const gray = input.match(/^oklch\(from (.+) l 0 none\)$/);
  if (gray) return { mode: 'oklch', l: evaluateColor(vars, gray[1], scheme).l, c: 0 };

  const labMix = input.match(/^color-mix\( ?in oklab, (.+?) ?\)$/);
  if (labMix) {
    const [first, second] = splitTopLevel(labMix[1]);
    const { color, weight } = weighted(vars, first, scheme);
    if (second === 'transparent') throw new Error(`composite over a surface instead: ${value}`);
    const a = oklab(color);
    const b = oklab(evaluateColor(vars, second, scheme));
    return oklch({
      mode: 'oklab',
      l: a.l * weight + b.l * (1 - weight),
      a: a.a * weight + b.a * (1 - weight),
      b: a.b * weight + b.b * (1 - weight),
    });
  }

  const mix = input.match(/^color-mix\( ?in oklch, (.+?) ?\)$/);
  if (mix) {
    const [first, second] = splitTopLevel(mix[1]);
    const { color: a, weight } = weighted(vars, first, scheme);
    const b = evaluateColor(vars, second, scheme);
    if (a.c > 0 && b.c > 0) throw new Error(`mix needs an uncolored side: ${value}`);
    return {
      mode: 'oklch',
      l: a.l * weight + b.l * (1 - weight),
      c: a.c * weight + b.c * (1 - weight),
      h: a.h ?? b.h,
    };
  }

  const parsed = oklch(input);
  if (!parsed) throw new Error(`not a color: ${value}`);
  return parsed;
}

/** The first argument of a color-mix: a color and its weight, 0–1. */
function weighted(
  vars: Map<string, string>,
  argument: string,
  scheme: 'light' | 'dark'
): { color: Oklch; weight: number } {
  const cut = argument.lastIndexOf(' ');
  const token = argument.slice(cut + 1);
  const weight =
    parseFloat(token.startsWith('var(') ? resolve(vars, token.slice(4, -1), scheme) : token) / 100;
  return { color: evaluateColor(vars, argument.slice(0, cut), scheme), weight };
}

function splitTopLevel(input: string): [string, string] {
  let depth = 0;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) return [input.slice(0, i).trim(), input.slice(i + 1).trim()];
  }
  throw new Error(`expected two arguments in light-dark(${input})`);
}

export const schemeFor: Record<Mode, 'light' | 'dark'> = {
  hardware: 'light',
  canvas: 'dark',
  accent: 'dark',
};
