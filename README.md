# Fluent UI

The design system for the Fluent web app: tokens, components, and docs. Components ship through a
[shadcn registry](https://ui.shadcn.com/docs/registry), so apps copy source in with the CLI and own
it from there.

## Develop

Clone the repo. Then:

```bash
pnpm install
pnpm dev            # docs at http://localhost:3000
pnpm registry:build # writes public/r/*.json
```

Before opening a PR:

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
```

## Cloudflare

Production hosting is an assets-only Cloudflare Worker serving the static export in `out/` at
<https://ui.fluent.bible>.

```bash
pnpm build:cf   # registry build plus Next static export
pnpm preview:cf # local Workers emulation
pnpm deploy:cf  # manual/emergency deploy; production uses Workers Builds
```

Workers Builds uses `main` as the production branch, `pnpm build:cf` as the build command, and
`pnpm exec wrangler deploy` as the deploy command.

The static deployment does not run `proxy.ts`. The direct markdown endpoints under `/llms.mdx/`,
plus `/llms.txt` and `/llms-full.txt`, remain available.

## Layout

| Path                   | What lives there                                                             |
| ---------------------- | ---------------------------------------------------------------------------- |
| `registry/web/tokens`  | Token layers: `primitives`, `brand`, `system`, `bindings`, plus `fonts`      |
| `registry/web/ui`      | Components, each with a colocated `.config.ts` for variants                  |
| `registry/web/lib`     | Shared helpers: `cn`, `scope` (FluentScope), `motion`, `tone`                |
| `registry.json`        | The registry manifest. Every shipped file is listed here                     |
| `content/docs`         | MDX docs. Demos (`*.demo.tsx`) sit next to the page that shows them          |
| `components/docs`      | Docs-only components (previews, install tabs, props tables). Never shipped   |
| `prototypes`           | Clickable flows at `/prototype/<id>`, built from the kit. Never shipped      |
| `components/prototype` | The prototype harness: viewer, canvas, frames, and the Android frame         |
| `test`                 | Guard tests (theme collisions, contrast, registry build) and component tests |

## Install in an app

See [Installation](content/docs/getting-started/install.mdx). In short: add the `@fluent` registry
to `components.json`, then `pnpm dlx shadcn@latest add @fluent/tokens @fluent/fonts @fluent/button`.
