# Changelog

Entries group by month. Each line names the registry item that changed.

## December 2026

- `dialog`, `alert-dialog`, `select`, `dropdown-menu`, `combobox`, `sheet`, and `tokens`: menus, selects, comboboxes, dialogs, and sheets now fill with `surface-raised` instead of `surface-highlight`, as the app shell aside and recordings player already did, and the shadcn `--popover` name inside a Fluent scope follows. In hardware they're one step lighter (bone-25) and stand off the page and its cards. Canvas looks the same. In accent they take the page's blue-700 instead of blue-500 and stand off on their shadow. `--card` stays on `surface-highlight`, because cards sit in the page. Re-add the items to pick up the new fill. Toasts, note cards, and `card` are unchanged.
- `cover`: `BookCover`'s page edges hold their size from a 160px tile up and shrink with a smaller cover, instead of staying 8px tall and 16px in, so a book reads as a book when it leads a 40px list row. Tiles at 160px and wider look the same. The docs page has an "In a row" example.
- `logo`: new. `Logo`, `LogoMark`, and `LogoWordmark`: the brand's own artwork as inline SVG in the brand's ink, so it follows hardware, canvas, and accent. The docs page also has the files as SVG, in the brand blue and white, under `/brand`. Shared with Fluent Mobile.
- `loader`: new. The Fluent mark, moving while a page, panel, or the app loads or syncs, drawn from `logo`'s blades. `write` draws each blade in and carries it off the end, `stream` runs a current through a resting mark, and `pulse` brightens one blade after another. For syncing, `upload` lifts the blades from the bottom up, `download` drops them from the top down, and `sync` runs the middle blade's current against the outer two. 16 to 64px, in the brand's ink on hardware, canvas, and accent. It needs no client JavaScript, so it renders in a route's `loading.tsx`.
- `spinner`: new. A small ring for buttons, rows, and fields, drawn like the stage ring: its four segments fill clockwise one after another, then empty in the same order. 12 to 24px, in the current text color or a tone's.
- `sync-cloud`: new. The header cloud, with Fluent Mobile's eight sync states. While syncing, its outline fills in four segments on the spinner's beat and its arrows lift `up`, `down`, or `both` ways; when syncing ends, the check draws in. Statuses sit on a badge in the tone's solid with its on-solid glyph, so green, amber, and red hold on hardware, canvas, and accent. Shared with Fluent Mobile, whose spinning refresh glyph it replaces.
- `button`: `isLoading` shows the new `spinner`, sized to the button, in place of a spinning Phosphor circle. Button now depends on `spinner` and no longer on `@phosphor-icons/react`; reinstall to pick it up.
- **Tokens:** loader animations `animate-loader-write`, `-stream`, `-pulse`, `-lift`, `-fill`, and `-calm`, and `animate-sync-lift` and `animate-sync-check` for `sync-cloud`. Under reduced motion a loader's blades and a spinner's segments stop and the whole loader fades slowly (`animate-loader-calm`), since the reduced-motion rule's 1ms would strobe a loop. Reinstall the tokens before adding `loader`, `spinner`, or `sync-cloud`.
- `sidebar`: on narrow screens, a `SidebarTrigger` in `SidebarHeader` now stays in the drawer and closes it, with the same sidebar icon in the same spot as on wide screens, named by the sidebar's `closeLabel`. The drawer's corner close button, which didn't line up with the header, only shows when the header has no trigger.
- **Tokens:** `--phase-fg` and `text-phase-fg` are removed. Text on a phase or stage wash is `fg-primary`, all of it (`fg-secondary` falls under AA on the stronger washes); icons on a wash use `--phase-vivid`. `attention-card`'s eyebrow is `fg-primary` and its icon and chevron are vivid. The phase scope is five names: solid, tint, vivid, on-solid, border.
- **Tokens:** the orange category hue moves from 48° to 55° (`--cat-orange: oklch(0.68 0.19 55)`, #e47600), so it sits evenly between red (26°) and amber (81°) instead of leaning red. Peer check, the third Draft stage and orange category chips follow.
- **Tokens:** new `--phase-vivid` (`text-phase-vivid`): the phase or stage hue at full color with only its lightness moved (at most 0.5 on hardware, at least 0.6 on canvas and accent, set by `--mode-vivid-floor` and `--mode-vivid-ceiling`), so a ring or stripe reads at 3:1 on its own wash. `stage-label` rings use it.
- **Tokens:** the phase scope is down to five names: `--phase-solid` and `--phase-tint` (the bases), `--phase-fg` (anything colored on the wash or page) and `--phase-on-solid` (text on the solid, bone 950 or white per hue), plus `--phase-border`. Removed: `--phase-ink`, `--phase-progress`, `--phase-action`, `--phase-action-fg`, `--phase-mark`, `--mode-solid-weight` and their utilities. Use `text-phase-fg` for rings, stripes, icons and colored text, and `bg-phase` with `text-phase-on-solid` for a stage button in every mode. `stage-label` and `attention-card` updated.
- `attention-card`: sets `data-stage` beside `data-phase`, so a card's wash is its stage's color (Peer check orange, each Check stage its own blue).
- **Tokens:** a `data-stage` scope gives a stage its own colors. It sets `--phase-solid` to the stage token, and the phase recipe recomputes tint, border, text, ink, action, mark and ring. Stage label already sets `data-stage`, so each label now reads in its own stage's color (Peer check is orange, not Draft's amber). The unused `--phase-step-1` to `-3` and their `bg-phase-step-*` utilities are removed.
- **Tokens:** progress rings are drawn in their phase's text color. `--phase-progress` is now `var(--phase-fg)`, set once in the phase scope. The `--sys-progress-*` roles and the `bg-progress-*` utilities are removed; use `text-phase-progress` inside a `data-phase` scope. On hardware the Draft ring is now the Draft label's brown.
- `audio-clip`: the play button is a flat `inverse` circle, no longer tactile, since a clip sits in a card and keys belong on the player's deck. Bubbles keep their solid button.
- Docs: Elevation states the tactile gate (holds a state, takes effect at once, belongs to the tool), which part each job gets, and that only tracks sink. Button, Icon button and DESIGN.md point to it.
- `recordings-player`: new. The player that floats over a chapter's text on the web: a deck of
- `waveform`: inline marks now sit in a gap in the bars, with 12px (`space/12`) clear on each side, as on Fluent Mobile, instead of over them. `WaveformBars` takes `gaps` for the same.
- `recordings-player`: the deck and screen corners now follow the nesting rule (the player's radius minus its border and padding), and the resize button sits 6px from the top and the end of the screen.
- Tokens: stage tokens are now the one source for stage colors. Phase steps and progress rings read `--sys-stage-*`, and two new stages cover the extra custom steps: `--sys-stage-draft-extra` (orange + 16% black, also Draft progress on hardware) and `--sys-stage-review-extra` (purple + 24% white, also Review progress on canvas), with `bg-stage-draft-extra` and `bg-stage-review-extra`.
- Tokens: `--cat-amber-deep` and `--cat-amber-strong` are removed. Peer check, the second Draft step, is the orange category color, and the third Draft step and Draft progress on hardware are orange 16% toward black. Draft's text on hardware drops its hand-tuned browns for the recipe, so it matches the warning ink. Docs: Color has an "Amber and orange, role by role" reference.
- Docs: Radius's nesting rule now covers borders, values off the scale, and controls in a corner.
- `waveform`: bars are now spaced like Fluent Mobile, one 2px bar every 6px, however wide the wave is. Given more bars than fit, it keeps the loudest in each slot (`fitBars`), so wide waves are sparser than before.
  small hardware keys flush against an accent screen. Small, it's one key, the verse and a short
  wave; expanded, it adds previous and next verse, whose recording it is, the time, and the
  waveform with each verse's start set in it. `takes` adds the conflict row, to step through takes
  and keep one. A chevron on hover resizes it. It eases between sizes and slides the takes row open and shut. Previous and next take are flat `ghost` buttons, since paging fails the tactile gate.
- `waveform`: `marksPlacement='inline'` sets the verse marks in the bars instead of a row under
  them, and `size='sm'` makes the bars 40px tall, for a compact player.
- `cover`: the eyebrow moves from the top corner to just above the heading, and is optional. Use it
  only over a verse range, like "Mark 14" above "17–21"; books and chapters drop it, so remove
  `eyebrow='Book'`. The top of the art now holds only the ring, so a cover reads when cropped or
  blown up. `BookCover` and `PassageCover` take `meta`, one quieter line under the cover only when
  something needs me, like "3 yours" or "2 comments". `CoverFace` takes `title`, the passage's
  name on the art, for large covers.
- `attention-card`: a new `media` slot, a small picture at the start like a passage's cover. With
  it the card opens that piece of work, as Fluent Mobile's Next up does, so Home's banners and Next
  up are one card. No dot shows with media.
- `stage-ring`: a new `kind` prop. `kind='stage'` fills each segment in as a solid quarter, split by a
  cross through the center, so a stage ring reads apart from a count ring; `count`, the default, stays an outlined ring. Pass
  `kind='stage'` wherever you draw `ringFills()` or `ringFillsOf()`. `stage-label` already does.
- `stage-label`: its ring is now drawn with `kind='stage'`, as solid quarters split by a cross.
- `stage-ring`: the done state is a solid disc in the ring's color with the check cut out of it, in
  place of a thin check inside the ring. Anything behind the ring shows through the check. The `xl`
  check is larger to read as a hole. `complete` still decides when it shows; nothing to change in
  callers.
- `take-fan`: other people's takes can share the fan. A `FanTake` with an `owner` carries that
  person's face, is named "Grace's take 1", and never deletes, whatever `onDelete` does. `TakeCard`
  takes an `owner` too, whose face starts the caption. Now depends on `avatar`; reinstall to pick it
  up.
- `take-fan`: the official take card's wave is readable on blue. Its bars took the page's inks,
  which go near black on the canvas, so played bars now take the on-accent ink and unplayed bars a
  40% wash of it.
- `theme`: phase actions. Inside a phase scope, `--phase-action`, `--phase-action-fg` and
  `--phase-mark` (with `bg-phase-action`, `text-phase-action-fg` and `text-phase-mark`) color a
  stage's action and the marks beside its words. They're the tint and phase text on paper, and the
  solid hue (with dark ink for an action) on canvas and accent, where the tint goes muddy. Each mode
  sets `--mode-solid-weight`.
- `attention-card`: the action line is gone. The title names the action ("Hear Ravi's 3 comments
  on Mark 14"), and a chevron at the card's end says the whole card is the button. `actionLabel`
  is optional and only read to screen readers; rewrite titles that relied on it. Takes a `stage`:
  the card becomes that stage's banner, in the phase tint and the phase's text color. Takes an
  `icon` for the dot's place, like a chat bubble for Peer Check; the icon and chevron take
  `--phase-mark`, solid on dark screens. Now depends on `workflow`.
- `pass-button`: removed. Review is one mode, commenting on a take, with no turns to hand over.
  Its docs redirect to Icon button, which draws the Write a comment button that took its place.
- `avatar`: every person shows as their account's face. A face's hue comes from its seed, the
  new `seed` prop (the account's ID; defaults to `name`), so it's the same on every phone and
  screen. `AvatarTurnOrder` is removed, with color by turn or place: drop the provider.
  `avatarFace` takes only the seed. Use faces for people, not initials.
- `attention-card`: `faces` takes names and draws their account faces, not initials.
- `note-card`: written comments. `NoteCardWriting` is the comment being written, in the recording
  card's place, with a field that takes focus and a check that saves. A compact note takes `text`
  in place of `levels` and shows the words, with nothing to play.
- `sidebar`: `SidebarNavSub`, links nested under the item before it, like a project's milestones.
  It indents its items behind a guide line and makes them 28px tall.
- `combobox`: new. A searchable picker: `Combobox`, `ComboboxInput`, `ComboboxContent`,
  `ComboboxGroup`, `ComboboxItem` and `ComboboxEmpty`. It matches every word of the search against
  an item's text, `keywords` and `description`, ignoring case and accents, hides groups with no
  match, and chooses with the arrow keys and Enter. Pass `filter={false}` to filter yourself.
- `workflow`: each status is its own stage. `Stage` gains `linguist`, `theological` and
  `consultant`, and `advanced` is removed, with `bg-stage-advanced`. Adds `phaseOf()`,
  `statusOfStage()`, `countFills()` and `MAX_SEGMENTS`.
- `stage-ring`: one segmented ring for stages and counts. `fills` takes two to 12 segments, `value`
  draws one arc past 12, sizes are `xs` (16), `sm` (24), `md` (28) and `xl` (56), and a finished
  ring keeps its segments with a check inside. `label` is optional; without it the ring is hidden
  from screen readers.
- `stage-label`: a 16px stage ring and the stage name, in the phase's progress color, with
  `data-phase` set. `StageDot` stays as the key's color.
- `cover`: the badge is a bare count ring, with no plate. `PassageCover` drops `meta`: the tile is
  the cover and title.
- `segmented-bar`: `CountBar`, a one-color bar for counting one thing. The legend fades a stage
  with nothing in it.
- `button`: `inverse` is the new default, the primary action on web and mobile. `solid` is for
  status and tones; pass `variant='solid'` to keep the old look. Adds `danger` (record red, no
  fill) and `xl`, Fluent Mobile's 52px dialog button. Soft and tactile hovers use `--alpha-8`.
- `icon-button`: takes over `round-button`. Adds `xl` (48px), `flat`, `selected`,
  `announceSelected`, `text` and `ProgressRing`; there's no tooltip at `xl`. `round-button` is
  removed, and its docs redirect to Icon button.
- `avatar`: takes over `reviewer-avatar`. `name` draws the generated face (`AvatarTurnOrder`,
  `avatarFace` and `nameHash` replace `ReviewerTurnOrder` and `beamFace`), `ring` adds `gap`,
  `selected` and `recording` at 2px on every size, `size` adds `xl` (48) and takes px, and `label`
  names it. `reviewer-avatar` is removed, and its docs redirect to Avatar.
- `note-card`: takes over `comment-pill` as `size="compact"`, with the same props. `CommentCard` is
  now `NoteCardRecording` and `CommentBars` is `NoteCardBars`. The card gains `selected` and
  `resolved`, a hairline border, the raised elevation, a body-sm transcript and a 32px close
  button. `comment-pill` is removed, and its docs redirect to Note card.
- `key`, `input`, `textarea`, `dropdown-menu`: Key `size='sm'` (56×48, the web deck key), Input
  `size='lg'` (48px, the touch size), Textarea `size='reading'`, and a `description` line on
  `DropdownMenuItem`.
- `verse-text`: `VerseMark` takes `edited`, a dashed underline in the text color with no fill,
  which stays under a recording outline.
- `table`: new. `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`
  (`secondary`) and `TableCaption`, with an overline head row, 48px rows, and
  `data-state="selected"` for the open row.
- `tokens`: changes to the tokens Fluent web and Fluent Mobile share.
  - `--cat-amber-strong`, a new primitive: the third Draft step, and Draft progress on hardware.
  - `accent-comment` is now the amber category hue in every mode, not mobile's yellow 400.
    `--comment-yellow` is removed.
  - Progress roles per mode: `--sys-progress-{draft,review,check,complete}` and
    `bg-progress-*`. Accent mode draws everything after Draft in the accent.
  - A phase scope: `data-phase="not-started | draft | review | check | complete"` sets
    `--phase-solid`, `-tint`, `-border`, `-fg`, `-ink`, `-step-1` to `-3` and `-progress`, with
    `bg-phase`, `bg-phase-tint` and the rest as utilities. Each step is the phase's hue, a mix of it
    at a fixed alpha step, or (for Check) the blue ramp.
  - Accent mode's surfaces match Fluent Mobile: `surface-default` blue-600,
    `surface-highlight` blue-500, `surface-sunken` blue-800. They're lighter, so small text stays
    on the page, `surface-raised` or `surface-sunken`. Tone tints keep their values.
- `reviewer-avatar`: the blue face is blue-500, as on mobile, not the brand blue.
- `tokens`: workflow stages step through phases. Peer check moves from orange to deep amber, so
  drafting and peer check read as one Draft phase. Added `bg-stage-linguist` (blue),
  `bg-stage-theological` (blue-500) and `bg-stage-consultant` (blue-300) to show the three
  advanced checks apart. They lighten along the blue ramp, so they stay visible on canvas
  surfaces. The one new primitive is `--cat-amber-deep`.
  `bg-stage-advanced` is unchanged.
- `workflow`: `statusFill`, `fillOf()`, `fillOrder`, `stageOfAny()`, `statusOfAny()` and the
  `StageOrStatus` type.
- `stage-label`, `segmented-bar` and `stage-columns`: `stage` (and a column's `counts`) also take a
  status, which shows the three advanced checks in their own colors and adds `data-status`. Passing
  a stage works as before.
- Registry: `meta.platform` is now `web`, `mobile` or `shared`, and every component sets it. Shared
  items carry a Shared chip and open with a callout saying how Fluent Mobile draws them. A new
  Platforms page lists every component by app, what's still to merge, and open parity questions.
- `key`: now shared, so its docs moved from Mobile to Actions.
- Docs: the Mobile section is gone. Each mobile-only page moved to the group for what it does
  (Actions, Data display or Passage) and keeps its Mobile chip. Passage is split into Audio, Script
  and Comments. Old `/docs/components/mobile/…` links redirect.
- Mobile, in beta and mobile only: `key`, `round-button`, `hardware-panel`, `take-fan`,
  `reviewer-avatar`, `word`, `range-waveform`, `comment-pill`, `pass-button`, `attention-card`.
  Ported from Fluent Mobile's component gallery, for its player, Range Review, and Home. Their docs
  live under Mobile and open with a Mobile only callout.
- `switch`: a `hardware` variant, Fluent Mobile's Mode toggle between Listen and Record. Mobile
  only.
- Registry: `meta.platform: "mobile"` marks an item built for Fluent Mobile's screens only. The docs
  sidebar shows it as a Mobile chip, which doesn't expire like Beta and New.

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
  a badge. The project example's passage covers use both.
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
- Passage, in beta: `waveform`, `audio-clip`, `verse-text`, `note-card`, and `passage-pager`, for
  reviewing a recorded passage. The waveform is a slider with verse marks and boxes for the
  stretches notes are about. Verse text shades the phrases notes are about. The note card holds one
  note, its recording, and what to do about it. A second example, `/examples/passage`, builds the
  community review screen from them.
- `button` and `icon-button`: a `tactile` variant, Fluent Mobile's round button. A raised face in a
  thin rim sinks when pressed, and `data-state="on"` holds it down.
- Passage components follow Fluent Mobile's player more closely. `verse-text` outlines noted phrases
  in the accent color, fills the open one, and joins touching marks with `joinStart` and `joinEnd`.
  `waveform` draws 2px rounded bars, quiet until played, with verse chips under them and no playhead
  line; `showPlayhead` is gone. `audio-clip` uses a tactile button. `note-card` sets its status,
  caption, and position in mixed-case meta, and verse numbers use the display face.
- Modes say whose work is on screen: hardware for the device, canvas for your own draft, accent for
  other people's voices. The color modes page explains it with Fluent Mobile's peer check, and the
  passage example sets its waveform strip in accent and keeps the rest in hardware.
- `button` and `icon-button`: `tactile` goes flat inside canvas and accent, like mobile's flat round
  button. New `shadow-tactile`, `shadow-tactile-pressed`, and `shadow-tactile-rim` carry the switch.
- A new role, `accent-comment`, mobile's comment yellow, for a comment while it is being recorded.
- `verse-text`: `VerseMark` takes `kind`. Comments, the default, are filled, as in mobile's peer
  check: navy when open and bone when selected in accent. Notes keep the outline. `recording`
  outlines a mark in the comment yellow, and playing now looks selected instead of amber.
- `waveform`: regions are lighter blocks behind the bars with a bracket above that starts at the
  badge. `lane` takes any row, `lanes` on `Waveform` leaves room for them, and `action` puts a
  button on the selected region's bottom edge. `recording` outlines a region in the comment yellow.
- `audio-clip`: `variant="bubble"`, a sunken pill with play at its end, and `selected` to outline it.
- The book example, `/examples/project`, follows Fluent's project flow: a projects list, then a
  project with an overview and a tab per book. The overview shows where the work is, what needs the
  manager, a row of chapter columns per book, and the team's week. A book tab picks chapters from
  their columns and shows their passages as covers, as on mobile. Each chapter carries one status,
  a drafter, and a peer checker. Assigning follows Fluent's rules, stages advance only from the
  editor, and export is USFM by book.
- Data display, in beta: `stage-columns` and `stage-label`. Stage columns draw a column per chapter,
  as tall as its passage count and stacked by stage, as one image with a summary label.
  `StageColumnPicker` makes them a multi-select listbox with mouse and keyboard ranges, and pages a
  long book in even parts. `stage-label` is a stage's color as a dot, alone or beside its name. The
  project example's chapter columns and statuses use both.
- `workflow`: `stageFill` gives each stage's background utility. `segmented-bar` uses it, with no
  change to its API.
- `segmented-bar`: the legend draws its dots with `StageDot`, so it now depends on `stage-label`.
  Its page says when to use the bar (totals, people, lists of projects) and when to use stage
  columns (one book).
- `app-shell`: `AppShellAside`, a panel at the end of the page for whatever is selected. On wide
  screens it pushes the page over instead of covering it and doesn't trap focus, so picking
  something else just updates it. On narrow screens it opens as a sheet. `AppShellBody` is now a
  grid, with the top bar across it and the page and aside below; pages without an aside look the
  same. On wide screens the panel is a floating card on `surface-raised` with an outline, its
  shadow isn't cut off, and its contents scroll rather than shrink in a short window.
- Radius: boxes round more as they get bigger. New roles `rounded-card` (16px, from
  `--brand-radius-card`) for cards, note cards, menus, and select lists, and `rounded-panel` (24px,
  from `--brand-radius-panel`) for dialogs and the app shell aside. `rounded-cover` is 8% of a
  cover's width, between `rounded-box` and `rounded-card`, so a small tile and a large cover both
  look right. `rounded-box` stays 8px for rows, fields, wells, and toasts. `cn` merges the new
  roles.
- Tokens: a web role, `surface-raised` (`bg-surface-raised`), for a card that floats over a page of
  `surface-highlight` cards. In hardware it's a new primitive, `bone-25`, between white and
  bone-50; in canvas and accent it matches `surface-highlight`, which has no lighter step that
  keeps text at AA.
- `cover`: a `PassageCover` tile that's a button with `aria-pressed` rings its cover, for the
  passage that's selected. The book example's tab uses it with `AppShellAside`: picking a passage
  cover opens the passage beside the page, with its recording, a way into it, and its chapter's
  people. Picking another cover swaps it in place.
