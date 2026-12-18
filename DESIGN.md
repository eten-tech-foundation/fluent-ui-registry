# Design notes

Fluent web shares its foundation with Fluent Mobile: the same bone and blue ramps, the same red, the same
role names, the same faces, and the same motion curve. The web adapts density and type sizes for a
desk, a mouse, and long working sessions.

## Token layers

1. **Primitives** (`@layer fluent.primitives`): raw ramps and scales. Nothing reads these but brand
   and system.
2. **Brand** (`@layer fluent.brand`): the few decisions a theme owns: brand colors, faces, UI
   weight, box radius, control radius.
3. **System** (`@layer fluent.system`): roles per color mode, washes, shadows, tones, the stage
   scale, and shadcn aliases inside `[data-theme~='fluent']` only.
4. **Bindings** (unlayered `@theme inline`): Tailwind utilities over the roles. Components read only
   these.

A retune is an unlayered `[data-theme='name']` block that overrides brand variables. It beats every
layer without specificity tricks.

## Color modes

- **Hardware** (default): warm bone surfaces for chrome, lists, and forms.
- **Canvas**: the dark reading and recording surface, `.dark` or `data-mode="canvas"`.
- **Accent**: blue surfaces for focused callouts, `data-mode="accent"`.

## Principles

- **Quiet chrome, loud content.** Surfaces stay warm and flat. Color goes to status, stage, and the
  one primary action per view.
- **Pills for actions, boxes for content.** Buttons and inputs use `rounded-control`. Cards, panels,
  and dialogs use `rounded-box`.
- **Overlines name, titles describe.** Small mono overlines label sections and metadata. Display
  type is for page titles and metrics.
- **Tactile only where the hand is.** A control is raised only if it holds a state, takes effect at
  once, and belongs to the tool rather than the work (the gate on the Elevation page): keys for
  audio, switches, segmented view tabs, and header buttons that show a state. Paging, commitments,
  forms and editing commands stay flat, and only tracks sink. Menus, dialogs, sheets, and toasts
  use `shadow-floating`.
- **Floating panels are raised.** Panels on `shadow-floating` fill with `surface-raised`: menus,
  selects, comboboxes, dialogs, sheets, the recordings player, and the app shell aside. Toasts stay
  `surface-inverse`.
- **Mobile's roles, plus what desktop needs.** The system colors are Fluent Mobile's roles one for
  one. A state mobile has no role for uses the role mobile uses for it. The web adds a role only
  when dense desktop screens need one, and lists it in the parity test: today those are
  `border-subtle`, the quiet line between things, and `surface-raised`, the floating panel fill.
- **Readable first.** Body text uses Atkinson Hyperlegible Next. Primary text meets WCAG AA on
  every surface in every mode, and secondary text on every surface but sunken wells, so secondary
  text stays off them. The contrast test enforces both.
