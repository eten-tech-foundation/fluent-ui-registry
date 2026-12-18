---
name: prototype-flows
description: Turn a described user flow, a set of design frames, or existing app screens into a clickable prototype in prototypes/ — flow.ts edits, screens built from the kit (or the phone skins for Fluent Mobile), stubs for what isn't designed, variant rows for a screen's states, and the integrity test. Use when someone narrates a flow, asks to prototype, map or port a feature, add a screen, state or link to a prototype, or check a prototype's canvas.
---

# Prototype flows

Prototypes live in `prototypes/<id>/` and open at `/prototype/<id>`. Read `prototypes/README.md` first; it
explains the flow data, link kinds, variants, and why screens are iframes. Copy the shape of the closest
existing prototype rather than starting blank:

- `web-project` — Fluent web, desktop, with app chrome (`shell.tsx`), a dialog, and a screen drawn at
  every stage with `variants`.
- `mobile-offline` — Fluent Mobile, phone, Next and Legacy screens, sheets and a mobile dialog.
- `next-review-loop` — Fluent Mobile, phone, a longer flow across two people's phones.

## Know which app it's for

`device` decides the app: `'desktop'` is Fluent web, `'phone'` is Fluent Mobile. The viewer badge, the
prototype index and the agent brief all read it. Say which app in the flow's `description` too.

## Where the screens come from

Pick the source before writing a screen, and say which one you used when you hand back.

- **A narrated flow.** Build from the kit and fill gaps with stubs (below).
- **Design frames.** Put the frame link in the screen's `figma` field. Match the frame's layout, wording
  and states; list anything you couldn't match as a `todo` note and in your hand-back, not silently.
- **An existing Fluent Mobile screen.** Port it one-to-one from fluent-mobile's `origin/main` (never a
  local checkout, which lags): read the screen and the `src/components/ui/*` parts it uses, and match
  layout, sizes, wording and which controls exist. Don't add controls the app doesn't have; a proposal
  gets a `todo` or `question` note saying so.

## From a description to `flow.ts`

1. List the screens. Give each a short kebab-case id and a title in the person's words. Add `route`
   when they name the real route.
2. Write each path as a flow: `{ id, title, steps }`, in the order they said it.
3. Add a link for every move between screens. Pick the kind deliberately:
   - `navigate` for a plain tap or click.
   - `overlay` for a sheet or dialog. Give that screen `presentation` and `over`. A dialog whose title
     depends on state sets it with `useOverlayHeading()`.
   - `conditional` when the move depends on something ("only if offline", "once it's assigned"). Put
     the condition in `when`, and add a knob so a reviewer can flip it.
   - `related` when two features touch the same thing without navigating ("both save audio to the
     phone"). Say what they share in `label`.
4. Ask about, or call out, `conditional` and `related` links the person implied but didn't name. These
   are the point of the canvas; don't drop them because the prototype clicks through without them.
5. Anything mentioned but not designed becomes `stub: true`, with a `todo` note saying what's missing.
6. Open questions and decisions from the conversation become `notes` on the screen they're about.
7. Sign and date every note you write or rewrite:
   - `by` is the person whose question or decision it is, by the name they go by, like `'Chad W'`.
     Usually that's the person you're working with. Never the agent. If you don't know their name,
     ask; check how they already sign notes in the flow before inventing a spelling.
   - `date` is today, as `'YYYY-MM-DD'`.
   - Rewriting a note, like turning a question into a decision, makes it the rewriter's: update
     `by` and `date`. Don't touch either on notes you didn't change.

   ```ts
   { on: 'review', kind: 'decision', by: 'Chad W', date: '2026-12-17', text: 'Q24: there is no Send back.' }
   ```

   The canvas shows each note with the author's initials and the date. The panel's Gaps tab lists
   notes by day, newest first, and filters them by person.

8. Mark a screen `agreed` only when the person you're working with says it's the direction, never on
   your own judgment. Sign and date it like a note:

   ```ts
   home: { title: 'Home · Joseph', agreed: { by: 'Joseph Skager', date: '2026-12-17' } }
   ```

   - Only a built screen with no open `question` or `todo` on it can be agreed. Settle those with the
     person first; the integrity test refuses the rest.
   - Right after agreeing, go through the screen's notes with the person. The ones that still apply
     are what was agreed, and the panel lists them right under the Agreed card. Rewrite or delete
     the ones that don't, like a decision since replaced or a note about a version that's gone.
   - Changing an agreed screen's design, beyond fixing a typo, takes `agreed` off until it's agreed
     again. Ask before doing it, and say in your hand-back that you did.

## One screen, many states

When a screen looks different by stage, role or status (a chapter at each stage, a passage online and
offline), keep it **one screen** driven by a state key, not one screen per state:

- Put the key in `state`, add a `select` knob for it, and read it with `useProto().state`.
- Add `variants: { key, label, values }` to the screen so the canvas draws every value side by side in a
  row under its flow. Each frame is pinned to its value; double-clicking one opens the prototype there.
- Splitting into near-identical screens clutters the flow rows and draws fake links between states.

## Screens

- One file per built screen at `prototypes/<id>/screens/<screen>.tsx`, bound in `prototypes/<id>/index.ts`.
  Shared pieces go in `prototypes/<id>/parts/`, fixtures in `prototypes/<id>/data.ts`.
- Build only from `@/registry/web/*` with Fluent utilities, per `DESIGN.md`. If a screen needs something
  the kit doesn't have, say so; don't hand-roll a component that belongs in the registry.
- Navigate only with `<ProtoLink link='…'>`, `<ProtoLink root='…'>`, or `useProto()`. Every `navigate`,
  `overlay`, and `conditional` link needs a `ProtoLink` on its source screen, in the screen's initial
  state, or the integrity test fails.
- **Fluent web:** pass `chrome` to `definePrototype` for the sidebar and top bar (see
  `web-project/shell.tsx`).
- **Fluent Mobile:** use the phone skins in `components/prototype/mobile/`, not plain kit layout:
  - Next screens: `NextScreen`, `NextHeader` and `BackButton` from `next-skin.tsx`. `NextScreen` turns
    on the phone type scale (`next-type.css`). Phone sizes stay scoped to phone screens; don't change a
    shared component for them.
  - Screens the app still draws in its older style: `LegacyScreen` and friends from `legacy.tsx`.
  - Confirmations: `MobileDialog` and `DialogAction` (stacked pills, no close button). Sheets:
    `BottomSheet`.
  - `useOnline()` reads the online knob; set `statusBar.onlineKey` so the status bar follows it.

## Check

1. `pnpm test test/prototype` — names any dangling id, unbound screen, unlinked step, link without a
   trigger, layout overlap, note without an author and a `YYYY-MM-DD` date, or agreed screen that's
   unsigned, a stub, or still has an open question or todo.
2. `pnpm lint` — blocks `next/*` and app imports in `prototypes/`.
3. Open `/prototype/<id>` and click every flow through. To check one screen in a given state, open its
   frame directly: `/prototype/<id>/frame?screen=<screen>&state=<url-encoded JSON>`, e.g.
   `{"page":"peer"}`.
4. Switch to the canvas (`?mode=canvas`, or press C). Check the variant rows, then the panel's
   **Gaps · N** tab: not built, nothing leads here, related, conditional, and notes. Your notes are
   under today's date there. Report what's there when you hand back, along with where the screens
   differ from their source.

### Leave the person's canvas alone

The person usually has the prototype's canvas open in the same browser you're checking with, and works
from it while you work. Checking a screen must never take them out of it.

- **Check in your own tab.** Open a new background tab for any check, do everything there (frame URLs,
  viewport sizes, clicks), and close it when you're done. Never navigate, resize or click through in
  the tab they're looking at.
- **Prefer the canvas itself.** A variant row or a frame on the canvas often shows the state already;
  read it there before opening anything.
- **If their tab moved anyway**, put it straight back on `/prototype/<id>` in Canvas view (C) and say
  so.

## Landing it

- One prototype, or one coherent step of one, per PR.
- If the next piece builds on a PR that isn't merged yet, ask for it to be merged first, or stack the
  new branch on it and target that branch. A squash-merged base leaves the stacked branch with a
  duplicate commit; fix that by merging `main` into it, not by force-pushing.
