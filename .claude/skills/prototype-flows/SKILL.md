---
name: prototype-flows
description: Turn a described user flow into a clickable prototype in prototypes/ — flow.ts edits, screens built from the kit, stubs for what isn't designed, and the integrity test. Use when someone narrates a flow, asks to prototype or map a feature, add a screen or link to a prototype, or check a prototype's canvas.
---

# Prototype flows

Prototypes live in `prototypes/<id>/` and open at `/prototype/<id>`. Read `prototypes/README.md` first; it
explains the flow data, link kinds, and why screens are iframes.

## From a narrated flow to `flow.ts`

1. List the screens the person mentions. Give each a short kebab-case id and a title in their words. Add
   `route` when they name the real route, and `figma` when they share a frame.
2. Write each path they describe as a flow: `{ id, title, steps }`, in the order they said it.
3. Add a link for every move between screens. Pick the kind deliberately:
   - `navigate` for a plain tap or click.
   - `overlay` for a sheet or dialog. Give that screen `presentation` and `over`.
   - `conditional` when the move depends on something ("only if offline", "if it's your chapter"). Put
     the condition in `when`, and add a knob so a reviewer can flip it.
   - `related` when two features touch the same thing without navigating ("both save audio to the
     phone"). Say what they share in `label`.
4. Ask about, or call out, `conditional` and `related` links the person implied but didn't name. These are
   the point of the canvas; don't drop them because the prototype clicks through without them.
5. Anything mentioned but not designed becomes `stub: true`, with a `todo` note saying what's missing.
6. Open questions and decisions from the conversation become `notes` on the screen they're about.

## Screens

- One file per built screen at `prototypes/<id>/screens/<screen>.tsx`, bound in `prototypes/<id>/index.ts`.
- Build only from `@/registry/web/*` with Fluent utilities, per `DESIGN.md`. Fixtures go in
  `prototypes/<id>/data.ts`.
- Navigate only with `<ProtoLink link='…'>`, `<ProtoLink root='…'>`, or `useProto()`. Every `navigate`,
  `overlay`, and `conditional` link needs a `ProtoLink` on its source screen.
- Phone prototypes use `MobileScreen`, `ScreenHeader`, and the harness's overlays. Desktop prototypes can
  pass `chrome` to `definePrototype` for a shell that stays mounted.

## Check

1. `pnpm test test/prototype` — the integrity test names any dangling id, unbound screen, unlinked step,
   or link without a trigger.
2. `pnpm lint` — blocks `next/*` and app imports in `prototypes/`.
3. Open `/prototype/<id>?mode=canvas` and look at the Gaps section: not built, nothing leads here,
   related, conditional, and notes. Report what's there when you hand back.
