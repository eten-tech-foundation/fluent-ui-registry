import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const shipped = ['ui', 'lib'].map(dir => path.resolve(__dirname, '../registry/web', dir));

/** Classes tied to the left or right edge; their start and end forms flip for right-to-left text. */
const physical =
  /(?<![\w-])-?(?:[\w-]+:)*(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|text-left|text-right|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-[\w./[\]-]+/g;

/** Centering with left-1/2 and a half translate lands in the same place in either direction. */
const allowed = new Set(['left-1/2']);

describe('right-to-left support', () => {
  it('uses start and end classes, never left or right ones', () => {
    const hits = shipped.flatMap(dir =>
      readdirSync(dir)
        .filter(name => /\.tsx?$/.test(name))
        .flatMap(name => {
          const text = readFileSync(path.join(dir, name), 'utf8');
          return [...text.matchAll(physical)]
            .map(match => match[0])
            .filter(cls => !allowed.has(cls))
            .map(cls => `${name}: ${cls}`);
        })
    );
    expect(hits).toEqual([]);
  });

  it('flips every horizontal slide for right-to-left text', () => {
    const hits = shipped.flatMap(dir =>
      readdirSync(dir)
        .filter(name => /\.tsx?$/.test(name))
        .filter(name => {
          const text = readFileSync(path.join(dir, name), 'utf8');
          return /(?<!-)translate-x-/.test(text) && !/rtl:[\w[\]=:-]*-translate-x-/.test(text);
        })
    );
    expect(hits).toEqual([]);
  });
});
