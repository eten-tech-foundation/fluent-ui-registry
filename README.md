# Fluent UI

The design system for the Fluent web app: tokens, components, and docs. Components ship through a
[shadcn registry](https://ui.shadcn.com/docs/registry), so apps copy source in with the CLI and own
it from there.

## Develop

```bash
pnpm install
pnpm dev            # docs at http://localhost:3000
pnpm registry:build # writes public/r/*.json
```

Before opening a PR:

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
```

## Layout

| Path                  | What lives there                                                             |
| --------------------- | ---------------------------------------------------------------------------- |
| `registry/web/tokens` | Token layers: `primitives`, `brand`, `system`, `bindings`, plus `fonts`      |
| `registry/web/ui`     | Components, each with a colocated `.config.ts` for variants                  |
| `registry/web/lib`    | Shared helpers: `cn`, `scope` (FluentScope), `motion`, `tone`                |
| `registry.json`       | The registry manifest. Every shipped file is listed here                     |
| `content/docs`        | MDX docs. Demos (`*.demo.tsx`) sit next to the page that shows them          |
| `components/docs`     | Docs-only components (previews, install tabs, props tables). Never shipped   |
| `test`                | Guard tests (theme collisions, contrast, registry build) and component tests |

## Install in an app

See [Installation](content/docs/getting-started/install.mdx). In short: add the `@fluent` registry
to `components.json`, then `pnpm dlx shadcn@latest add @fluent/tokens @fluent/fonts @fluent/button`.
