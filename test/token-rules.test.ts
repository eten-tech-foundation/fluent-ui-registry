import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
const system = read('registry/web/tokens/system.css');

/** Every color-mix() in a file, with its parentheses balanced. */
function colorMixes(css: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (;;) {
    const start = css.indexOf('color-mix(', from);
    if (start < 0) return out;
    let depth = 0;
    let end = start;
    for (; end < css.length; end++) {
      if (css[end] === '(') depth++;
      else if (css[end] === ')' && --depth === 0) break;
    }
    out.push(css.slice(start, end + 1).replace(/\s+/g, ' '));
    from = end + 1;
  }
}

describe('token rules', () => {
  it.each(['registry/web/tokens/system.css', 'registry/web/tokens/brand.css'])(
    'every color-mix in %s weighs with a fixed alpha step',
    file => {
      const adHoc = colorMixes(read(file)).filter(mix => /\d%/.test(mix));
      expect(adHoc).toEqual([]);
    }
  );

  // Color-coded tokens read the category hues, a mix of one, or (for blue) the blue ramp, so a
  // retuned hue carries through every stage, phase, and progress color.
  it('stage, phase, and progress colors read the category hues', () => {
    const decls = [
      ...system.matchAll(
        /^\s*(--(?:sys-stage|phase-solid|phase-step|sys-progress)[\w-]*):([^;]+);/gm
      ),
    ];
    expect(decls.length).toBeGreaterThan(20);
    const offCat = decls
      .map(([, name, value]) => [name, value.replace(/\s+/g, ' ').trim()] as const)
      .filter(
        ([, value]) =>
          /oklch\(\s*[\d.]|#[0-9a-f]{3,8}\b|rgb\(/i.test(value) ||
          !/var\(--(?:sys-cat|cat|blue|phase|sys-progress|sys-accent-primary|sys-fg-secondary)-?/.test(
            value
          )
      );
    expect(offCat).toEqual([]);
  });

  it('reviewer faces read the category hues', () => {
    const faces = [
      ...read('registry/web/ui/reviewer-avatar.tsx').matchAll(/color: '([^']+)'/g),
    ].map(m => m[1]);
    expect(faces).toHaveLength(6);
    expect(faces.filter(face => !/^var\(--(?:sys-cat|blue)-[\w-]+\)$/.test(face))).toEqual([]);
  });
});
