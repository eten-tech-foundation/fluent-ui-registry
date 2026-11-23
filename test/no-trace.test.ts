import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const skip = new Set(['node_modules', '.next', '.source', '.git', 'pnpm-lock.yaml']);
const textFile = /\.(tsx?|mjs|js|json|css|mdx?|ya?ml)$/;

/** Names of outside projects this system draws on; none may appear in source or shipped output. */
const forbidden = [String.fromCharCode(103, 101, 115, 115, 111), 'ram' + 'son'];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (skip.has(entry.name)) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : textFile.test(entry.name) ? [full] : [];
  });
}

describe('no outside references', () => {
  it('keeps source, docs, and public/r free of them', () => {
    const hits = walk(root).flatMap(file => {
      const text = readFileSync(file, 'utf8').toLowerCase();
      return forbidden
        .filter(word => text.includes(word))
        .map(word => `${path.relative(root, file)}: ${word}`);
    });
    expect(hits).toEqual([]);
  });
});
