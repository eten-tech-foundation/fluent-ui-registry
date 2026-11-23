import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import registry from '@/registry.json';

const root = path.resolve(__dirname, '..');

interface BuiltItem {
  name: string;
  files: { path: string; content?: string; target?: string }[];
}

describe('shadcn build', () => {
  let out: string;

  beforeAll(() => {
    out = mkdtempSync(path.join(tmpdir(), 'fluent-registry-'));
    execFileSync('pnpm', ['exec', 'shadcn', 'build', '--output', out], {
      cwd: root,
      stdio: 'pipe',
    });
  }, 60_000);

  afterAll(() => {
    rmSync(out, { recursive: true, force: true });
  });

  it.each(registry.items.map(item => item.name))('builds %s with file contents', name => {
    const built = JSON.parse(readFileSync(path.join(out, `${name}.json`), 'utf8')) as BuiltItem;
    expect(built.name).toBe(name);
    expect(built.files.length).toBeGreaterThan(0);
    for (const file of built.files) expect(file.content?.length, file.path).toBeGreaterThan(0);
  });

  it('ships token files to styles/fluent', () => {
    const built = JSON.parse(readFileSync(path.join(out, 'tokens.json'), 'utf8')) as BuiltItem;
    expect(built.files.map(file => file.target)).toEqual([
      'styles/fluent/primitives.css',
      'styles/fluent/brand.css',
      'styles/fluent/system.css',
      'styles/fluent/bindings.css',
    ]);
  });
});
