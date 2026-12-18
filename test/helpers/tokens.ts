import { readFileSync } from 'node:fs';
import path from 'node:path';

import { clampChroma, type Oklch, oklab, oklch } from 'culori';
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
export function modeVars(
  mode: Mode,
  tone?: string,
  phase?: string,
  stage?: string
): Map<string, string> {
  const vars = new Map<string, string>();
  const files = ['primitives.css', 'brand.css', 'system.css'];
  const applies = (selectors: string[]) =>
    selectors.some(
      s =>
        s === ':root' ||
        s === '[data-theme]' ||
        s === '[data-mode]' ||
        s === modeSelector[mode] ||
        (tone !== undefined && s === `[data-tone='${tone}']`) ||
        (phase !== undefined && (s === '[data-phase]' || s === `[data-phase='${phase}']`)) ||
        (stage !== undefined && (s === '[data-stage]' || s === `[data-stage='${stage}']`))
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
 * `var()`, `oklch(from <color> l 0 none)`, the vivid lightness clamp, and `color-mix()` in oklch or oklab with the weight on
 * either color and one side uncolored.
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

  // The vivid recipe: keep chroma and hue, clamp lightness, then map into sRGB as a browser does.
  const vivid = input.match(/^oklch\( ?from (var\(--[\w-]+\)) clamp\((.+?), l, (.+?)\) c h ?\)$/);
  if (vivid) {
    const base = evaluateColor(vars, vivid[1], scheme);
    const num = (arg: string) =>
      parseFloat(arg.startsWith('var(') ? resolve(vars, arg.slice(4, -1), scheme) : arg);
    const l = Math.min(num(vivid[3]), Math.max(num(vivid[2]), base.l));
    return clampChroma({ ...base, l }, 'oklch') as Oklch;
  }

  // With one side uncolored, an oklab mix keeps the colored side's hue, so it matches oklch here.
  // Two colored sides mix in oklab, straight across.
  const mix = input.match(/^color-mix\( ?in ok(lch|lab), (.+?) ?\)$/);
  if (mix) {
    const [first, second] = splitTopLevel(mix[2]);
    const split = (arg: string): [string, number | null] => {
      const cut = arg.lastIndexOf(' ');
      const token = cut < 0 ? '' : arg.slice(cut + 1);
      // A weight is a whole token at the top level, never the tail of a nested color.
      const balanced = token.split('(').length === token.split(')').length;
      if (!balanced) return [arg, null];
      const raw = token.startsWith('var(')
        ? resolve(vars, token.slice(4, -1), scheme)
        : /^[\d.]+%$/.test(token)
          ? token
          : null;
      return raw === null ? [arg, null] : [arg.slice(0, cut), parseFloat(raw) / 100];
    };
    const [firstColor, firstWeight] = split(first);
    const [secondColor, secondWeight] = split(second);
    const weight = firstWeight ?? (secondWeight === null ? 0.5 : 1 - secondWeight);
    const a = evaluateColor(vars, firstColor, scheme);
    const b = evaluateColor(vars, secondColor, scheme);
    if (a.c > 0 && b.c > 0) {
      if (mix[1] !== 'lab') throw new Error(`an oklch mix needs an uncolored side: ${value}`);
      const [x, y] = [oklab(a), oklab(b)];
      const lerp = (p: number, q: number) => p * weight + q * (1 - weight);
      const mixed = oklch({
        mode: 'oklab',
        l: lerp(x.l, y.l),
        a: lerp(x.a, y.a),
        b: lerp(x.b, y.b),
      });
      return { mode: 'oklch', l: mixed.l, c: mixed.c, h: mixed.h };
    }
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
