import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import registry from '@/registry.json';

const root = path.resolve(__dirname, '..');

interface Item {
  name: string;
  type: string;
  files: { path: string; type: string; target?: string }[];
  registryDependencies?: string[];
  meta?: { status?: string; statusSince?: string; platform?: string };
}

const items = registry.items as Item[];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]
  );
}

describe('registry.json', () => {
  it('has unique item names', () => {
    const names = items.map(item => item.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('points at files that exist', () => {
    const missing = items
      .flatMap(item => item.files.map(file => file.path))
      .filter(p => !existsSync(path.join(root, p)));
    expect(missing).toEqual([]);
  });

  it('lists every shipped source file', () => {
    const listed = new Set(items.flatMap(item => item.files.map(file => file.path)));
    const shipped = walk(path.join(root, 'registry/web'))
      .map(file => path.relative(root, file))
      .filter(file => !file.endsWith('.test.tsx'));
    expect(shipped.filter(file => !listed.has(file))).toEqual([]);
  });

  it('only depends on items it defines', () => {
    const names = new Set(items.map(item => `@fluent/${item.name}`));
    const unknown = items
      .flatMap(item => item.registryDependencies ?? [])
      .filter(dep => dep.startsWith('@fluent/') && !names.has(dep));
    expect(unknown).toEqual([]);
  });

  it('declares registryDependencies for every registry import', () => {
    const problems: string[] = [];
    for (const item of items) {
      const deps = new Set(item.registryDependencies ?? []);
      const own = new Set(item.files.map(file => file.path));
      for (const file of item.files) {
        if (!/\.tsx?$/.test(file.path)) continue;
        const source = readFileSync(path.join(root, file.path), 'utf8');
        for (const match of source.matchAll(/from '@\/registry\/web\/(ui|lib)\/([\w.-]+)'/g)) {
          const target = `registry/web/${match[1]}/${match[2]}`;
          const owner = items.find(other =>
            other.files.some(f => f.path.replace(/\.tsx?$/, '') === target)
          );
          if (!owner || own.has(owner.files[0].path)) continue;
          if (!deps.has(`@fluent/${owner.name}`))
            problems.push(`${item.name} -> @fluent/${owner.name}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('gives every component a status and a docs page', () => {
    const components = items.filter(item => item.type === 'registry:ui');
    const docs = walk(path.join(root, 'content/docs/components')).map(file => path.basename(file));
    for (const item of components) {
      expect(item.meta?.status, item.name).toBeDefined();
      expect(docs, item.name).toContain(`${item.name}.mdx`);
    }
  });

  it('says which app every component is for', () => {
    const unmarked = items
      .filter(item => item.type === 'registry:ui')
      .filter(item => !['web', 'mobile', 'shared'].includes(item.meta?.platform ?? ''))
      .map(item => item.name);
    expect(unmarked).toEqual([]);
  });

  it('flags shared items at the top of their page, naming the Fluent Mobile counterpart', () => {
    const pages = walk(path.join(root, 'content/docs/components'));
    for (const item of items.filter(item => item.meta?.platform === 'shared')) {
      const page = pages.find(file => file.endsWith(`/${item.name}.mdx`));
      expect(page, item.name).toBeDefined();
      const body = readFileSync(page!, 'utf8').split(/^---$/m)[2] ?? '';
      expect(body.match(/<Callout|<ComponentPreview/)?.[0], item.name).toBe('<Callout');
      expect(body, item.name).toContain("title='Shared with Fluent Mobile'");
    }
  });

  it('flags mobile-only items at the top of their page, in the group for what they do', () => {
    expect(existsSync(path.join(root, 'content/docs/components/mobile'))).toBe(false);
    const pages = walk(path.join(root, 'content/docs/components'));
    for (const item of items.filter(item => item.meta?.platform === 'mobile')) {
      const page = pages.find(file => file.endsWith(`/${item.name}.mdx`));
      expect(page, item.name).toBeDefined();
      const body = readFileSync(page!, 'utf8').split(/^---$/m)[2] ?? '';
      expect(body.match(/<Callout|<ComponentPreview/)?.[0], item.name).toBe('<Callout');
      expect(body, item.name).toContain("title='Mobile only'");
    }
  });
});
