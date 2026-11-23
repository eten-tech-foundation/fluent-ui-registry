import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';

import { visit } from 'unist-util-visit';

/**
 * Inlines `file=...` fenced-code imports for docs MDX.
 *
 * Supports whole files, line ranges (`#L5-L14`), and named regions:
 * `file=./demo.tsx#region=Helpers,Demo`. Region snippets include the file's
 * leading directives/imports, prune unused imports against the region body,
 * and strip `// #region` marker lines from output.
 *
 * Kept as `.mjs` so Next.js/Turbopack can load it from a serializable plugin
 * path in `source.config.ts`.
 *
 * @typedef {{ rootDir?: string }} RemarkSnippetImportOptions
 *
 * @param {RemarkSnippetImportOptions} [options]
 * @returns {import('unified').Plugin<[], import('mdast').Root>}
 */
export default function remarkSnippetImport(options = {}) {
  const rootDir = path.resolve(options.rootDir ?? process.cwd());

  return async (tree, vfile) => {
    const mdxFilePath = vfile.path ?? vfile.history?.[vfile.history.length - 1];

    /** @type {Array<Promise<void>>} */
    const tasks = [];
    visit(tree, 'code', node => {
      const directive = parseSnippetDirective(node.meta);
      if (!directive) return;
      tasks.push(
        (async () => {
          node.value = await resolveSnippet({
            mdxFilePath,
            rootDir,
            directive,
          });
        })()
      );
    });

    await Promise.all(tasks);
  };
}

export { remarkSnippetImport };

/**
 * Parse a fenced-code meta string into a snippet directive.
 *
 * @typedef {{ filePath: string; fragment: string | undefined }} ParsedDirective
 *
 * @param {string | null | undefined} meta
 * @returns {ParsedDirective | null}
 */
export function parseSnippetDirective(meta) {
  if (!meta) return null;
  const match = meta.match(/(?:^|\s)file=([^\s]+)/);
  if (!match) return null;
  const raw = match[1];
  const hashIndex = raw.indexOf('#');
  if (hashIndex === -1) {
    return { filePath: raw, fragment: undefined };
  }
  return {
    filePath: raw.slice(0, hashIndex),
    fragment: raw.slice(hashIndex + 1),
  };
}

/**
 * Resolve a directive against the filesystem and return the displayable
 * snippet string (post-extraction, post-rewrite). Throws on path traversal,
 * unreadable files, invalid line ranges, or missing regions.
 *
 * @param {{ mdxFilePath: string | undefined; rootDir: string; directive: ParsedDirective }} args
 * @returns {Promise<string>}
 */
export async function resolveSnippet({ mdxFilePath, rootDir, directive }) {
  if (!mdxFilePath) {
    throw new Error(
      `remark-snippet-import: cannot resolve file=${directive.filePath} — the MDX file has no known path.`
    );
  }

  const resolvedRoot = path.resolve(rootDir);
  const resolved = path.resolve(path.dirname(mdxFilePath), directive.filePath);
  const [rootDirReal, candidateReal] = await Promise.all([
    realpath(resolvedRoot),
    realpath(resolved),
  ]);
  const relativeToRoot = path.relative(rootDirReal, candidateReal);
  if (
    candidateReal !== rootDirReal &&
    (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot))
  ) {
    throw new Error(
      `remark-snippet-import: refusing to import ${directive.filePath} — resolves outside rootDir (${rootDirReal}).`
    );
  }

  let source;
  try {
    source = await readFile(candidateReal, 'utf8');
  } catch (cause) {
    throw new Error(
      `remark-snippet-import: failed to read ${candidateReal} (from file=${directive.filePath})`,
      { cause }
    );
  }

  const slice = extractSlice(source, directive.fragment, {
    file: candidateReal,
    raw: directive.filePath,
  });
  return rewriteRegistryImports(slice).replace(/\n+$/, '');
}

/**
 * @param {string} source
 * @param {string | undefined} fragment
 * @param {{ file: string; raw: string }} context
 * @returns {string}
 */
function extractSlice(source, fragment, context) {
  if (!fragment) return source;

  const regionMatch = fragment.match(/^region=(.+)$/);
  if (regionMatch) {
    const names = regionMatch[1]
      .split(',')
      .map(name => name.trim())
      .filter(Boolean);
    if (names.length === 0) {
      throw new Error(`remark-snippet-import: empty region= list in file=${context.raw}`);
    }
    const importItems = parseImportBlockItems(source);
    const regions = names.map(name => extractRegion(source, name, context));
    const regionBody = regions.join('\n\n');
    const prunedItems = pruneImportItems(importItems, regionBody);
    const importsText = renderImportItems(prunedItems).trim();
    const parts = [importsText, ...regions.map(r => r.trim())].filter(Boolean);
    return `${parts.join('\n\n')}\n`;
  }

  const lineMatch = fragment.match(/^L(\d+)(?:-L?(\d+)?)?$/);
  if (lineMatch) {
    const start = Number.parseInt(lineMatch[1], 10);
    const lines = source.split('\n');
    if (lineMatch[2] !== undefined) {
      const end = Number.parseInt(lineMatch[2], 10);
      validateLineRange(fragment, start, end, lines.length, context);
      return `${lines.slice(start - 1, end).join('\n')}\n`;
    }
    if (fragment.includes('-')) {
      validateLineRange(fragment, start, lines.length, lines.length, context);
      return `${lines.slice(start - 1).join('\n')}\n`;
    }
    validateLineRange(fragment, start, start, lines.length, context);
    return `${lines[start - 1] ?? ''}\n`;
  }

  throw new Error(
    `remark-snippet-import: unrecognized fragment "#${fragment}" in file=${context.raw}`
  );
}

/**
 * @param {string} fragment
 * @param {number} start
 * @param {number} end
 * @param {number} lineCount
 * @param {{ file: string; raw: string }} context
 */
function validateLineRange(fragment, start, end, lineCount, context) {
  if (start > end) {
    throw new Error(
      `remark-snippet-import: invalid line fragment "#${fragment}" in file=${context.raw} — start line ${start} is greater than end line ${end}.`
    );
  }
  if (start < 1 || end < 1 || start > lineCount || end > lineCount) {
    throw new Error(
      `remark-snippet-import: invalid line fragment "#${fragment}" in file=${context.raw} — bounds ${start}-${end} are outside 1-${lineCount}.`
    );
  }
}

/**
 * Demo files import registry source so the docs app renders real components.
 * Snippets are copyable consumer examples, so rewrite those imports to the
 * consumer runtime path recommended in the installation docs.
 *
 * @param {string} source
 * @returns {string}
 */
function rewriteRegistryImports(source) {
  return source
    .replace(/(["'])@\/registry\/web\/ui\/([^"']+)\1/g, '$1@/components/fluent/$2$1')
    .replace(/(["'])@\/registry\/web\/lib\/([^"']+)\1/g, '$1@/lib/fluent/$2$1');
}

const REGION_OPEN = /^\s*\/\/\s*#region\s+(\S.*?)\s*$/;
const REGION_CLOSE = /^\s*\/\/\s*#endregion(?:\s+(\S.*?))?\s*$/;

/**
 * @param {string} source
 * @param {string} name
 * @param {{ file: string; raw: string }} context
 * @returns {string}
 */
function extractRegion(source, name, context) {
  const lines = source.split('\n');
  let openIndex = -1;
  let closeIndex = -1;
  /** @type {string[]} */
  const stack = [];

  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(REGION_OPEN);
    if (open) {
      if (open[1] === name && openIndex === -1) {
        openIndex = i;
      }
      if (openIndex !== -1) stack.push(open[1]);
      continue;
    }
    const close = lines[i].match(REGION_CLOSE);
    if (close && openIndex !== -1) {
      const expected = stack.pop();
      if (close[1] && expected && close[1] !== expected) {
        throw new Error(
          `remark-snippet-import: mismatched #endregion in ${context.file} — expected "${expected}", got "${close[1]}".`
        );
      }
      if (stack.length === 0) {
        closeIndex = i;
        break;
      }
    }
  }

  if (openIndex === -1 || closeIndex === -1) {
    throw new Error(
      `remark-snippet-import: region "${name}" not found in ${context.file} (from file=${context.raw}).`
    );
  }

  const body = lines.slice(openIndex + 1, closeIndex);
  const stripped = body.filter(line => !REGION_OPEN.test(line) && !REGION_CLOSE.test(line));
  return dedent(stripped).join('\n');
}

/**
 * @typedef {{ kind: "directive" | "comment" | "blank" | "import"; text: string }} ImportBlockItem
 */

/**
 * Walk the leading top-of-file block (directives, comments, imports, blanks)
 * and return one item per logical statement, preserving original whitespace
 * and multi-line shape for each import.
 *
 * @param {string} source
 * @returns {ImportBlockItem[]}
 */
function parseImportBlockItems(source) {
  const lines = source.split('\n');
  /** @type {ImportBlockItem[]} */
  const items = [];
  /** @type {string[]} */
  let buffer = [];
  let parenDepth = 0;
  let braceDepth = 0;
  let inMultilineImport = false;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (inMultilineImport) {
      buffer.push(line);
      parenDepth += countChar(line, '(') - countChar(line, ')');
      braceDepth += countChar(line, '{') - countChar(line, '}');
      if (
        parenDepth <= 0 &&
        braceDepth <= 0 &&
        (trimmed.endsWith(';') || trimmed.endsWith('"') || trimmed.endsWith("'"))
      ) {
        items.push({ kind: 'import', text: buffer.join('\n') });
        buffer = [];
        inMultilineImport = false;
        parenDepth = 0;
        braceDepth = 0;
      }
      i++;
      continue;
    }

    if (trimmed === '') {
      items.push({ kind: 'blank', text: line });
      i++;
      continue;
    }

    if (
      trimmed.startsWith('"use client"') ||
      trimmed.startsWith("'use client'") ||
      trimmed.startsWith('"use server"') ||
      trimmed.startsWith("'use server'")
    ) {
      items.push({ kind: 'directive', text: line });
      i++;
      continue;
    }

    if (trimmed.startsWith('//')) {
      // Region markers terminate the import block — they belong to the body,
      // not the preamble. Plain comments (license banners, attribution) are
      // still preserved.
      if (REGION_OPEN.test(line) || REGION_CLOSE.test(line)) break;
      items.push({ kind: 'comment', text: line });
      i++;
      continue;
    }

    if (trimmed.startsWith('/*')) {
      const block = [];
      while (i < lines.length) {
        block.push(lines[i]);
        if (lines[i].includes('*/')) {
          i++;
          break;
        }
        i++;
      }
      items.push({ kind: 'comment', text: block.join('\n') });
      continue;
    }

    if (trimmed.startsWith('import ') || trimmed === 'import') {
      buffer.push(line);
      parenDepth += countChar(line, '(') - countChar(line, ')');
      braceDepth += countChar(line, '{') - countChar(line, '}');
      const closed =
        parenDepth <= 0 &&
        braceDepth <= 0 &&
        (trimmed.endsWith(';') || trimmed.endsWith('"') || trimmed.endsWith("'"));
      if (closed) {
        items.push({ kind: 'import', text: buffer.join('\n') });
        buffer = [];
        parenDepth = 0;
        braceDepth = 0;
      } else {
        inMultilineImport = true;
      }
      i++;
      continue;
    }

    break;
  }

  while (items.length > 0 && items[items.length - 1].kind === 'blank') {
    items.pop();
  }

  return items;
}

/**
 * @param {ImportBlockItem[]} items
 * @returns {string}
 */
function renderImportItems(items) {
  return items.map(item => item.text).join('\n');
}

/**
 * Drop imports whose bound names are not referenced in `body`, and prune
 * named-import lists down to the identifiers actually used. Side-effect
 * imports are always preserved (they may load CSS or set up globals).
 * Statements that don't parse cleanly are kept verbatim, on the principle
 * that over-keeping is safer than over-pruning.
 *
 * @param {ImportBlockItem[]} items
 * @param {string} body
 * @returns {ImportBlockItem[]}
 */
function pruneImportItems(items, body) {
  const isUsed = buildIdentifierChecker(body);

  /** @type {ImportBlockItem[]} */
  const kept = [];
  for (const item of items) {
    if (item.kind !== 'import') {
      kept.push(item);
      continue;
    }
    const analyzed = analyzeImport(item.text);
    if (analyzed.kind === 'side-effect' || analyzed.kind === 'unparsed') {
      kept.push(item);
      continue;
    }
    const rebuilt = analyzed.rebuild(isUsed);
    if (rebuilt !== null) {
      kept.push({ kind: 'import', text: rebuilt });
    }
  }

  /** @type {ImportBlockItem[]} */
  const collapsed = [];
  for (let i = 0; i < kept.length; i++) {
    const item = kept[i];
    if (item.kind === 'blank') {
      if (collapsed.length === 0) continue;
      if (collapsed[collapsed.length - 1].kind === 'blank') continue;
      const hasNonBlankAfter = kept.slice(i + 1).some(it => it.kind !== 'blank');
      if (!hasNonBlankAfter) continue;
    }
    collapsed.push(item);
  }
  return collapsed;
}

/**
 * @param {string} body
 * @returns {(name: string) => boolean}
 */
function buildIdentifierChecker(body) {
  return name => {
    if (!name) return false;
    const escaped = name.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`).test(body);
  };
}

/**
 * @typedef {(
 *   | { kind: "side-effect" }
 *   | { kind: "unparsed" }
 *   | { kind: "named"; rebuild: (isUsed: (name: string) => boolean) => string | null }
 * )} ImportAnalysis
 *
 * @param {string} text
 * @returns {ImportAnalysis}
 */
function analyzeImport(text) {
  const trimmed = text.trim();

  if (/^import\s+["'][^"']+["']\s*;?\s*$/.test(trimmed)) {
    return { kind: 'side-effect' };
  }

  const sourceMatch = trimmed.match(/\bfrom\s+(["'][^"']+["'])\s*;?\s*$/);
  if (!sourceMatch) {
    return { kind: 'unparsed' };
  }
  const source = sourceMatch[1];

  let head = trimmed
    .slice(0, sourceMatch.index)
    .replace(/^import\b/, '')
    .trim();
  let isTypeImport = false;
  if (/^type\b/.test(head)) {
    isTypeImport = true;
    head = head.replace(/^type\b/, '').trim();
  }

  let defaultName = null;
  let namespaceName = null;
  /** @type {{ local: string; raw: string }[] | null} */
  let namedList = null;

  const defMatch = head.match(/^([A-Za-z_$][\w$]*)/);
  if (defMatch) {
    defaultName = defMatch[1];
    head = head
      .slice(defMatch[0].length)
      .replace(/^\s*,\s*/, '')
      .trimStart();
  }

  const nsMatch = head.match(/^\*\s+as\s+([A-Za-z_$][\w$]*)/);
  if (nsMatch) {
    namespaceName = nsMatch[1];
    head = head
      .slice(nsMatch[0].length)
      .replace(/^\s*,\s*/, '')
      .trimStart();
  }

  const namedMatch = head.match(/^\{([\s\S]*)\}\s*$/);
  if (namedMatch) {
    namedList = namedMatch[1]
      .split(',')
      .map(entry => entry.trim())
      .filter(Boolean)
      .map(entry => {
        let isType = false;
        let spec = entry;
        if (/^type\b/.test(spec)) {
          isType = true;
          spec = spec.replace(/^type\b/, '').trim();
        }
        const asMatch = spec.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
        if (asMatch) {
          return {
            local: asMatch[2],
            raw: `${isType ? 'type ' : ''}${asMatch[1]} as ${asMatch[2]}`,
          };
        }
        if (!/^[A-Za-z_$][\w$]*$/.test(spec)) {
          throw new Error('unparseable named specifier');
        }
        return { local: spec, raw: `${isType ? 'type ' : ''}${spec}` };
      });
  } else if (head.length > 0) {
    return { kind: 'unparsed' };
  }

  return {
    kind: 'named',
    rebuild: isUsed => {
      const keepDefault = Boolean(defaultName && isUsed(defaultName));
      const keepNamespace = Boolean(namespaceName && isUsed(namespaceName));
      const keptNamed = namedList ? namedList.filter(n => isUsed(n.local)) : null;

      const hasSurvivors = keepDefault || keepNamespace || (keptNamed && keptNamed.length > 0);
      if (!hasSurvivors) return null;

      /** @type {string[]} */
      const parts = [];
      if (keepDefault && defaultName) parts.push(defaultName);
      if (keepNamespace && namespaceName) parts.push(`* as ${namespaceName}`);
      if (keptNamed && keptNamed.length > 0) {
        parts.push(`{ ${keptNamed.map(n => n.raw).join(', ')} }`);
      }
      const prefix = isTypeImport ? 'import type ' : 'import ';
      return `${prefix}${parts.join(', ')} from ${source};`;
    },
  };
}

/**
 * @param {string} line
 * @param {string} char
 * @returns {number}
 */
function countChar(line, char) {
  let count = 0;
  for (const c of line) if (c === char) count++;
  return count;
}

/**
 * @param {string[]} lines
 * @returns {string[]}
 */
function dedent(lines) {
  let min = Number.POSITIVE_INFINITY;
  for (const line of lines) {
    if (line.trim() === '') continue;
    const match = line.match(/^[\t ]*/);
    const indent = match ? match[0].length : 0;
    if (indent < min) min = indent;
  }
  if (min === Number.POSITIVE_INFINITY || min === 0) return lines;
  return lines.map(line => (line.length >= min ? line.slice(min) : line));
}
