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
   link without a trigger, note without an author and a `YYYY-MM-DD` date, or agreed screen that's
   unsigned, a stub, or still has an open question or todo.
2. `pnpm lint` — blocks `next/*` and app imports in `prototypes/`.
3. Open `/prototype/<id>?mode=canvas` and look at the Gaps section: not built, nothing leads here,
   related, conditional, and notes. Your notes are under today's date there. Report what's there
   when you hand back.
