import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const shipped = ['ui', 'lib'].map(dir => path.resolve(__dirname, '../registry/web', dir));

/** Imports and calls that only work in a client component under React Server Components. */
const clientOnly =
  /from '@phosphor-icons\/react'|React\.(?:createContext|useState|useEffect|useLayoutEffect|useContext|useRef|useId|useSyncExternalStore)\b|\bcreatePortal\b/;

describe('client boundary', () => {
  it('marks every kit file that needs the client with use client', () => {
    const missing = shipped.flatMap(dir =>
      readdirSync(dir)
        .filter(name => /\.tsx?$/.test(name))
        .filter(name => {
          const code = readFileSync(path.join(dir, name), 'utf8');
          return clientOnly.test(code) && !code.startsWith("'use client';");
        })
    );
    expect(missing).toEqual([]);
  });
});
