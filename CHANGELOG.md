# Changelog

Entries group by month. Each line names the registry item that changed.

## November 2026

- `tokens`: first release. Primitives, brand, and system layers, with hardware, canvas, and accent
  modes, tones, and the stage scale.
- `fonts`: Plus Jakarta Sans, Atkinson Hyperlegible Next, and Atkinson Hyperlegible Mono, self-hosted.
- `cn`, `scope`, `motion`, `tone`: shared helpers.
- Actions, in beta: `button`, `icon-button`, `button-group`, `dropdown-menu`.
- Forms, in beta: `field`, `input`, `textarea`, `checkbox`, `switch`, `select`.
- Navigation, in beta: `tabs`, `breadcrumb`.
- Overlays, in beta: `dialog`, `alert-dialog`, `sheet`, `tooltip`.
- Feedback, in beta: `toaster`, `progress`, `skeleton`.
- Data display, in beta: `card`, `badge`, `avatar`, `segmented-bar`.
- Layout, in beta: `separator`.
- `tokens`: nine category hues (`--cat-*` and `--sys-cat-*`) and `--alpha-48`. The danger, success,
  warning, and info solids now read the red, green, amber, and blue hues, with no visual change, and
  the shadcn `--chart-*` names point at category hues inside a Fluent scope.
- `tokens`: removed the red, green, and amber ramps. Status inks, the record red, and the invalid
  edge are now mixes of the category hues, and status inks clear AA on every surface. Added
  `--alpha-100`.
- `tokens`: aligned with the Fluent Mobile color roles. The canvas record red mixes at 82% to match
  mobile's lighter red, and `fg-inactive` uses mobile's steps in canvas and accent. Added
  `--alpha-82`.
- `tokens` and every component: system roles and color utilities now use Fluent Mobile's role
  names, such as `bg-surface-highlight`, `text-fg-secondary`, and `bg-accent-primary`. Web-only
  roles moved into mobile's groups (`border-*`, `fill-*`, `shadow-scrim`), composite shadows moved
  to `--sys-elevation-*`, and `bg-clear` and the three bevel edges gained utilities.
- `category-colors`: `catChipStyle` and `catDotStyle` for data that carries its own color.
- Data display, in beta: `category-tag`.
- `tokens` and `field`: an invalid control scopes itself to the danger tone, and its edge is the
  danger ink. Removed `--sys-border-invalid` and `border-border-invalid`. A caller's `data-tone`
  overrides the invalid tone.
- `tokens`: removed `--sys-accent-primary-hover` and `bg-accent-primary-hover`. Use
  `bg-tone-hover`, which defaults to the accent.
- `tokens` and every component: the system colors are now Fluent Mobile's roles, one for one.
  Removed `fg-tertiary`, `border-default`, `border-strong`, `border-track`, `border-focus`, the
  `fill-*` washes, `shadow-scrim`, `accent-ink`, and `shadow-menu` and `shadow-overlay`. Components
  follow mobile: outlines and dividers are `border-rim`, hover and press are `surface-default` and
  `surface-sunken`, placeholders are `fg-secondary`, the scrim is `shadow-cast`, and menus, dialogs,
  and sheets use `shadow-floating`. The switch and segmented tabs use the raised and inset bevels,
  with the switch track on `fg-inactive`, and avatars are inverse. Hardware `fg-secondary` moves to
  mobile's bone-700, which clears AA everywhere but `surface-sunken`, so the segmented tabs track
  and the shadcn `--muted` name move to `surface-default`. Added the `bg-shadow-*` utilities.
- `tokens`: focus rings use the accent ink (`ring-tone-ink`), which clears 3:1 on every surface. The
  brand blue fell to 1.5:1 on a canvas field.
- `tokens` and `category-colors`: workflow stages use Fluent Mobile's stage colors, taken from the
  category hues (gray, amber, orange, purple, blue, green), and hold in every mode. Category chips
  mix toward the mode's page and text colors. Removed `--sys-cat-paper`, `--sys-cat-ink`, and the
  per-mode stage values.
- `tokens`: added `border-subtle`, the first web-only role: the primary text color at 12% opacity,
  for every line that is not a control's edge. `separator`, the `select` and `dropdown-menu`
  separators, the underline `tabs` rule, the `sheet` header and footer rules, `card` edges, the
  outline `badge`, and the shadcn `--border` and `--sidebar-border` names use it. `border-rim` now
  marks only things you operate: fields, checkboxes, and outline buttons.
- `tokens`: a scope that sets `data-mode` keeps its mode on a page with a `.dark` class. Only a scope
  with no mode follows `.dark`. Canvas is documented as a region for reading and recording, not an
  app-wide dark theme.
- Every item: `shadcn add` now writes to `components/fluent`, `lib/fluent`, and `styles/fluent`
  regardless of the app's `components.json` aliases, so nothing lands in `components/ui`.
  `button.config.ts`, `icon-button.config.ts`, and `badge.config.ts` are renamed to
  `-variants.ts`, because the CLI could not rewrite imports of a `.config` file.
- Every component: start and end classes replace left and right ones, so components mirror in
  right-to-left pages. `sheet` slides in from the end edge, the `switch` thumb and `breadcrumb`
  carets flip, and a test rejects left and right classes.
- Every component: no built-in English. `dialog` and `sheet` require `closeLabel` while the close
  button shows. `button` takes `loadingLabel`, `AvatarStack` takes `overflowLabel`, and
  `Breadcrumb` no longer sets its own `aria-label`. `segmented-bar` requires a `label` for the bar
  and for each segment, and drops `unit` and the `stageLabels` export. A test rejects text written
  into kit markup.
- `scope`: menus, tooltips, and dialogs opened inside a `ColorModeScope` keep its mode instead of
  falling back to the outer scope's.
- `card`: a header-only card has bottom padding, and a footer right after the header keeps its gap.
  `asChild` renders a link with card styles, and an interactive card shows a focus ring when it,
  or a button stretched over it, has keyboard focus.
- `avatar`: the gap between stacked avatars is a cutout instead of a ring in the page color, so it
  shows whatever surface the stack sits on. The overflow count reads "+3" in right-to-left pages,
  and `overflowLabel` also takes a string, for server components.
- `button` and `breadcrumb`: marked `'use client'`, so they render from React Server Components.
  Phosphor icons need the client, and a test now checks every kit file that does.
- Layout, in beta: `sidebar` and `app-shell`. The sidebar is the app navigation column, on
  `surface-default` with a `border-subtle` edge, with nav items, counts, groups, a header and
  footer, and a trigger. It hides on wide screens and opens as a drawer from the start edge below
  `lg`. Nav items style from `aria-current`, so router links mark the current page themselves. The
  app shell fills the viewport with the sidebar, a 48px top bar, and a page that scrolls on its
  own. The sidebar header is the same height as the top bar, so their contents line up. A trigger
  in the sidebar header and one in the top bar hand off to each other: one shows at a time, and
  focus follows. The example page uses both.
- `sheet`: `side='start'` slides it in from the start edge, for navigation.
- `workflow`: chapter statuses in order, `stageOf()` for the stage people see, and `ringFills()`
  and `ringFillsOf()` for how far a chapter or a book has come. `segmented-bar` now takes its
  `Stage` type from here, with no change to its API. A new Workflow page explains each status and
  names one label per stage.
- Data display, in beta: `stage-ring` and `cover`. The stage ring has a segment for each stage of
  work, fills by verses while drafting and a third per advanced check, and becomes a check when
  done. It draws in the current text color. `cover` brings mobile's book and passage covers: the
  same generated art, from `cover-art`, growing bluer with progress, always canvas, with the ring as
  a badge. The example's pericope grid and sidebar books use both.
- `stage-ring`: segments animate as they fill, each a little after the one before, and the check
  pops in when the last stage is done. Uses `motion`; reduced motion turns it off.
- `cover-shader` and `cover`: covers paint with a mesh gradient shader from Paper Shaders, seeded
  per passage and bluer with progress, like the SVG art. Every cover shares one WebGL context for
  its still, and a cover moves only while pointed at or focused, or with `live`. The SVG art shows
  where WebGL2 isn't available and during server rendering.
- `cover`: finished work sits on a dark blue ground, with the shader over it. Passage tiles no longer
  dim on hover. Instead the cover moves and rises 2px onto `shadow-floating`, on hover and on
  keyboard focus.
- `stage-ring`: the step to done stays visible. The last segment finishes filling, then the ring
  turns into a check. Segments fill in turn only as a ring first appears; later changes animate at
  once.
