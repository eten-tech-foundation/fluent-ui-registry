# Prototypes

Clickable flows built from the kit, for working out a feature before it's built in Fluent Mobile or
fluent-web. Each one opens at `/prototype/<id>` in two views:

- **Prototype** shows one screen at a time, on an Android frame or a desktop window, to click through as a
  user would.
- **Canvas** shows every screen at once, with arrows for each link, the flows as rows, sticky notes, and
  hatched frames for screens not built yet. The panel lists the gaps and copies a brief about any screen
  for an agent.

Both views share one panel of knobs (scenario state like Online or role, device size, color mode,
direction), so you can flip a condition and watch every screen change.

Nothing here ships to consumers: prototypes import the kit like an app would. They're public on the
docs site, unlinked and marked `noindex`.

## Layout

```
prototypes/
  flows.ts               every flow, for routes and tests that only read the graph
  index.ts               every prototype with its screens
  <id>/
    flow.ts              the graph: screens, flows, links, notes, knobs. Plain data, no React
    index.ts             binds screen ids to components with definePrototype
    data.ts              the prototype's own fixtures
    screens/<screen>.tsx one file per built screen, named after its id
```

The harness lives in `components/prototype/`. The routes in `app/prototype/` read `flows.ts`, so a new
prototype needs no route changes.

## The flow

`flow.ts` describes the feature without rendering it, so the canvas layout, the integrity test, and
agents can read it.

- **Screens** have a title, and optionally a description, the real `route` they stand for, and a `figma`
  link. A screen with `presentation: 'sheet' | 'dialog'` and `over: '<screen>'` is an overlay drawn on top
  of that screen. `stub: true` marks a screen that isn't built yet; it renders as a placeholder with Back.
  `variants` draws a screen once per value of one state key, in a row of its own under the flow it's in,
  like a chapter page at every stage. Each frame pins that value; double-click one to open the prototype
  there. The prototype itself still shows the screen once.
- **Flows** are named paths through the screens, like "Assign chapters". Each becomes a row on the canvas.
  A screen in several flows is drawn once, in the first.
- **Roots** are screens the app's chrome can open from anywhere, like sidebar items. A flow may jump to a
  root without a link.
- **Knobs** expose state for the panel. Screens read and write it with `useProto()`.
- **Notes** are sticky notes on a screen: `question`, `todo`, `decision`, `note`, `new` or `backlog`.
  Use `new` for something the shipped app doesn't have yet, and `backlog` for something planned
  for later. Every note has `by`, the person whose question or decision it is (not an agent), and
  `date`, the day it was written or last changed, as `YYYY-MM-DD`. The canvas and the panel show
  the author's initials and the date, and the Gaps tab lists notes by day and filters them by
  person.
- **Agreed** screens are the direction: build them as drawn. `agreed: { by, date }` on a screen,
  signed and dated like a note, puts an Agreed badge by its name on the canvas and who agreed in the
  panel. Only a built screen with no open `question` or `todo` can be agreed; the integrity test
  checks. Once a screen is agreed, its notes that still apply are what was agreed, and the panel
  lists them right under the Agreed card; rewrite or delete the ones that no longer apply.
  Changing an agreed screen's design takes `agreed` off until it's agreed again.
- **Flags** mark the part of a screen a `new` or `backlog` note is about. Wrap it in
  `<ProtoFlag kind='backlog' label='…'>` from `components/prototype/flag`: a dashed outline and a
  tag, with the label on hover. The panel's "New and backlog flags" switch hides them all, for a
  clean screenshot.

### Link kinds

| Kind          | On the canvas         | Means                                                         |
| ------------- | --------------------- | ------------------------------------------------------------- |
| `navigate`    | Solid arrow           | Clicking goes to the next screen                              |
| `overlay`     | Dotted arrow          | Clicking opens a sheet or dialog over the screen              |
| `conditional` | Amber arrow, `If …`   | Only goes there when `when` holds, like "offline"             |
| `related`     | Dashed blue, no arrow | Two features touch the same thing; nothing navigates along it |

Call out `related` and `conditional` links even when the prototype doesn't need them to click through.
They're what a reviewer most needs to see.

## Screens

Screens are ordinary components built from `@/registry/web/*`. Two rules keep the canvas honest:

- Navigate only through declared links. Wrap the control in `<ProtoLink link='<id>'>`, or call
  `useProto().follow('<id>')`, `back()`, or `goRoot('<root>')`. ESLint blocks `next/*` and app imports in
  this folder.
- Every `navigate`, `overlay`, and `conditional` link needs a `ProtoLink` on its source screen. That's
  where the canvas draws the arrow from, and the integrity test checks it. For a conditional trigger that
  does something else the rest of the time, pass `when={…}`: while it's false, the click is left to the
  child's own handler.

A prototype can pass `chrome` to `definePrototype` for app chrome that stays mounted around every screen,
like fluent-web's sidebar and top bar (see `web-project/shell.tsx`). Phone prototypes get the Android
status bar and gesture pill from the harness, plus `MobileScreen`, `ScreenHeader`, and `BottomSheet`
from `components/prototype/mobile/`.

## Why each screen is an iframe

Every screen renders in its own same-origin iframe at `/prototype/<id>/frame`, sized to the device. Kit
components read the real viewport: the sidebar switches to a drawer below 64rem, the app shell is
`h-svh`, and menus portal to the page. An iframe gives each screen a real viewport of the right size, so
a 412px phone screen behaves like one even on a wide canvas. The viewer talks to frames with
`postMessage` (state, display, and which screen to show), and canvas frames report where their
`ProtoLink`s are so arrows start at the control.

Open a frame URL on its own to see one screen full size.

## Adding a prototype

1. Copy the shape of an existing one: `prototypes/<id>/flow.ts` with `defineFlow`, then
   `index.ts` with `definePrototype`.
2. Add the flow to `prototypes/flows.ts` and the prototype to `prototypes/index.ts`, in the same order.
3. Write each screen in `screens/<screen>.tsx`. Leave a screen as `stub: true` until it's built.
4. Run `pnpm test test/prototype` and open `/prototype/<id>?mode=canvas` to check the graph.
