# Agent guide

Read `DESIGN.md` before touching tokens or components.

## Rules

- Registry source (`registry/web/**`) ships into consumer apps. Import only `@/registry/web/*`,
  React, Radix, and npm packages listed in the item's `dependencies`. ESLint enforces this.
- Components style with the Fluent utilities from `bindings.css` (`bg-surface-default`, `text-fg-secondary`,
  `rounded-control`, `text-label`, …). Never use shadcn names (`bg-primary`, `text-muted-foreground`)
  or raw palette steps (`bg-blue-700`) inside a component.
- Import `cn` from `@/registry/web/lib/cn`, not a `lib/utils` path. The CLI rewrites `lib/utils`
  imports to the consumer's own helper, which doesn't know the Fluent utilities.
- Every part that renders an element uses `React.forwardRef` and `ComponentPropsWithoutRef`. The
  Fluent web app runs React 18, where a plain function component drops its ref and breaks Radix
  `asChild` triggers. Only Root and Provider wrappers stay plain functions.
- New or changed shipped files go in `registry.json`. Run `pnpm registry:build` and commit nothing
  under `public/r` by hand.
- Every component gets: a docs page in `content/docs/components/<group>/<name>.mdx`, a demo file with
  `// #region` markers, a test in `test/components`, `meta.status` in `registry.json`, and a line in
  `CHANGELOG.md`.
- `bindings.css` must not declare any key the Fluent web app already maps in its `@theme` block. The
  collision test lists them.
- `prototypes/**` never ships. Screens navigate only through links declared in their `flow.ts`, via
  `ProtoLink` or `useProto()`. See `prototypes/README.md` and the `prototype-flows` skill.

## Commands

`pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm registry:build`, `pnpm build`.

Cloudflare static hosting: `pnpm build:cf` writes `out/`; `pnpm preview:cf` emulates the
assets-only Worker locally.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
