import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const shipped = ['ui', 'lib'].map(dir => path.resolve(__dirname, '../registry/web', dir));

function shippedSources() {
  return shipped.flatMap(dir =>
    readdirSync(dir)
      .filter(name => /\.tsx?$/.test(name))
      .map(name => ({
        name,
        code: readFileSync(path.join(dir, name), 'utf8')
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/^\s*\/\/.*$/gm, ''),
      }))
  );
}

/** Attributes people read or hear, given a literal value instead of one the app passes in. */
const literalText =
  /\b(?:aria-label|aria-description|aria-valuetext|aria-roledescription|title|placeholder|alt)=(?:'[^']*[A-Za-z][^']*'|"[^"]*[A-Za-z][^"]*"|\{`[^`]*[A-Za-z][^`$]*(?:\$\{[^}]*\}[^`]*)*`\})/g;

/** Words written straight into the markup, like <span>Loading</span>. */
const jsxWords = /(?<![=-])>\s*[A-Za-z][^<>{}()=;]*<\/?[A-Za-z]/g;

describe('translatable text', () => {
  it('takes every readable attribute from props', () => {
    const hits = shippedSources().flatMap(({ name, code }) =>
      [...code.matchAll(literalText)].map(match => `${name}: ${match[0]}`)
    );
    expect(hits).toEqual([]);
  });

  it('writes no words into the markup', () => {
    const hits = shippedSources().flatMap(({ name, code }) =>
      [...code.matchAll(jsxWords)].map(match => `${name}: ${match[0].trim()}`)
    );
    expect(hits).toEqual([]);
  });
});
