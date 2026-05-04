# CREASE — Project Plan

## What this is

A PWA that presents origami folding instructions on a phone with the polish
and focus of the LEGO Builder app. The MVP is the traditional crane,
authored as static SVG content with a clean folding UX wrapped around it.

## Why this exists

Existing origami apps are either ad-supported diagram dumps or gamified
folding simulators. None of them treat the *folding experience itself* as a
design problem worth solving carefully. There's room for a small, opinionated,
beautiful tool that respects both the craft and the folder.

The author has a clear vision for the user-facing interaction model, which
is the rare ingredient. Past side projects have stalled on creative direction;
this one won't, because the design is largely settled before code starts.

## Scope philosophy

- **MVP is one model, folded end-to-end with delight.** Not a library, not an
  authoring tool, not a platform. The traditional crane, beautifully presented.
- **Author-as-user is a first-class concern.** The app's success depends on
  whether *adding the second model* feels good, not just whether folding the
  first one feels good. Authoring ergonomics matter from day one.
- **Resist platform creep.** No accounts, no sharing, no community features.
  PWA is the primary build target; if the project earns wider use, a Capacitor
  wrapper adds iOS and Android app-store distribution without rewriting.
  Build the thing for the love of the thing; if it grows beyond personal use,
  that's bonus.

## Architecture decisions (settled)

### Content format: two-layer SVG per step

Each step is a single SVG file with two named groups:

```xml
<svg ...>
  <g id="paper">
    <!-- traced paper outline -->
  </g>
  <g id="notation">
    <!-- arrows, fold lines, symbols -->
  </g>
</svg>
```

The app toggles the `notation` layer's visibility:
- Focused step: both layers visible
- Preview steps (n-1, n+1): only `paper` layer visible

### Why two-layer SVG and not a structured semantic schema

Earlier in the design conversation, an elaborate JSON schema with semantic
symbol types (`valley_fold`, `petal_fold`, `inside_reverse_fold`, etc.) was
designed in detail. It was rejected in favor of plain SVG for several reasons:

1. **Reuses mature tooling.** Inkscape and Illustrator are excellent. Building
   a worse version is months of work for no payoff.
2. **Authoring is dramatically faster.** No custom editor required.
3. **Aligns with the long-term ambition.** The pie-in-the-sky version of this
   project is *programmatic* diagram generation from paper-state data
   (FOLD format, etc.). That dream system would also output SVG. Keeping the
   app as an SVG viewer means future programmatic generators slot in cleanly
   without re-architecting.
4. **Author's semantic taxonomy isn't actually needed by the app.** The
   `petal_fold` type was a convenience for the author, but the *app* doesn't
   need to know what a petal fold is in order to render it.

The semantic schema work wasn't wasted — it identified the visual vocabulary
the author needs to draw consistently. That vocabulary becomes a **style
guide / template SVG** (a swatch sheet of standard symbols to copy-paste from)
rather than a code-enforced schema.

### Step data schema (minimal)

```json
{
  "id": "crane",
  "name": "Traditional Crane",
  "designer": "Traditional",
  "difficulty": "intermediate",
  "estimatedMinutes": 15,
  "paperShape": "square",
  "paperColorHint": "single",
  "steps": [
    {
      "id": "step_01",
      "stepNumber": 1,
      "svg": "steps/01.svg",
      "instruction": "Start with a square, color side down."
    }
  ]
}
```

One JSON file per model. SVGs referenced, not inlined.

### Authoring workflow

1. Fold the model slowly by hand
2. Photograph each step at the chosen step boundary
3. Open Inkscape, drop photo as background reference layer
4. Trace the paper outline into the `paper` group
5. Draw notation (arrows, fold lines, symbols) into the `notation` group,
   copy-pasting from the style template
6. Export, drop into `public/models/crane/steps/`
7. Reference from `crane.json`

### Symbol style guide

A separate SVG file (`templates/symbols.svg`) holds the canonical visual
representation of each symbol type. Copy-paste into new step files for
consistency. Not enforced by code; enforced by author discipline using the
template.

The vocabulary the author has settled on for the crane:

- `valley_fold_line` — dashed line indicating valley crease
- `mountain_fold_line` — dash-dot line indicating mountain crease
- `fold_arrow` — cubic Bezier curve with configurable arrowheads
  - Arrowhead styles: solid (lands on front), hollow (lands behind),
    split (front-and-back), none
  - Either or both endpoints can have arrowheads
- `flip_over` — curved arrow with half-twist glyph
- `rotate` — circular arrow with degree indication
- `repeat_behind` — curved arrow with squiggle through it; means "this step's
  action also happens on the back of the model"
- `squash_fold` — labeled callout for the named operation
- `petal_fold` — labeled callout for the named operation
- `inside_reverse_fold` — mountain fold + arrow, with x-ray indication of
  hidden geometry

## UI / interaction model (settled)

### Three-panel layout

- **Center**: focused current step, both `paper` and `notation` layers visible
- **Left**: previous step preview, only `paper` layer visible
- **Right**: next step preview, only `paper` layer visible
- Mirrors how diagram books work — folder samples next/previous state
  constantly while folding the current step

### Controls

- **Top-left**: step number (e.g., "7 / 15")
- **Top-right**: dismiss (X) and help (?) buttons
  - Help button shows explanations for symbols on the current step
- **Top edge**: thin progress bar
- **Bottom**: instruction text in a tray
  - Tray defaults to "peek" state — visible but not dominant
  - Drag handle to expand to full or dismiss
- **Left/right of tray**: previous/next arrow buttons

### Interactions

- Tap current step → advance (consistent with arrow buttons)
- Swipe horizontally → advance/reverse
- Tap a preview step → that step becomes focused (jumps forward or back)
- Pinch-zoom / pan **on focused step only** (previews stay reference-only)
- Screen wake-lock active during folding session

### Design rationale notes

- The user's rhythm is "fold, set down paper, advance, pick up paper" — design
  optimizes for *minimizing transition cost* between paper and phone, not for
  one-handed operation.
- Multiple paths to the same action (tap, swipe, button) is good UX, not
  redundancy.
- The previews being symbol-free is intentional — symbols are about
  *what to do*, state is about *what it looks like*. Previews are
  state-reference.

## Crane fold sequence (target: ~9 steps)

Working sequence at intermediate-folder granularity, using the symbol
vocabulary above:

1. Square paper, color side down
2. Pre-crease both diagonals (valley) and both book folds (mountain)
3. Collapse to preliminary base
4. Squash fold the right flap (`repeat_behind`)
5. Petal fold the squashed flap upward (`repeat_behind`)
6. Bird base complete; inside reverse fold both lower points up between
   the layers
7. Inside reverse fold one tip down to form the head
8. Fold both wings down
9. Crane complete

(Step count may shift slightly during authoring — this is the target shape,
not a contract.)

## Reference materials for tracing

- **OrigamiUSA traditional crane PDF** (Marc Kirschenbaum, free) — visual
  reference for paper state at each fold stage. Note: his version is a
  beginner-oriented 26-step diagram with minimal symbol vocabulary; the
  author is targeting a denser ~9-step intermediate version, so will use
  Kirschenbaum as state reference but make own editorial decisions about
  step boundaries.
- **Personal photographs** — fold the crane slowly, photograph at chosen
  step boundaries, trace from own photos. Resolves IP cleanly and gives
  full control of granularity.
- **Robert Lang's *Origami Design Secrets*** — recommended general reference
  for diagramming style and conventions, even though the traditional crane
  isn't its main content.

## Tech stack

- **Vite + React + TypeScript** for the PWA shell
- **`vite-plugin-pwa`** for service worker and manifest
- No UI component library (bespoke design)
- No router needed initially (single-view app)
- `useState`/`useReducer` for state, no external state management
- Service worker caches all SVGs for offline folding
- **Capacitor** is the named escape hatch for app-store distribution if PWA
  install ergonomics on a target platform ever stop being workable — wraps
  the same Vite build as iOS/Android apps without a source rewrite

## Roadmap to MVP

Roughly ordered, each unit is a session or two of work:

### Phase 1 — Scaffolding
- Vite + React + TS + PWA plugin bootstrap
- Manifest and service worker basics
- "Hello world" rendering on actual phone via local network
- Install to home screen, verify PWA behavior

### Phase 2 — SVG rendering primitive
- Component that renders an SVG with toggleable layer visibility
- Hand-make 3-4 ugly placeholder SVGs with `paper` and `notation` groups
- Verify layer toggle works visually

### Phase 3 — Three-panel layout
- Focused step + flanking previews
- Phone-first viewport, single device target initially
- Resolve SVG sizing/scaling decisions (likely fixed scale across steps so
  paper appears consistent step-to-step)

### Phase 4 — Navigation
- Tap-to-advance, swipe gestures, arrow buttons
- Tap preview to jump
- Persist current step across reloads
- Step number indicator and progress bar

### Phase 5 — Instruction tray
- Peek/full/dismissed states
- Drag handle interaction
- Default to peek

### Phase 6 — Zoom/pan on focused step
- Pinch-zoom and pan
- Reset on step change

### Phase 7 — Polish
- Screen wake-lock during folding
- Help button showing symbol explanations
- Step transitions (probably crossfade)
- Empty/error states
- Test on actual phone hardware end-to-end

### Phase 8 — Real content
- Fold the crane, photograph each chosen step
- Build the symbol style template SVG
- Trace and notate all crane steps in Inkscape
- Wire up `crane.json`

### Phase 9 — Validation: model #2
- Pick a simple second traditional model (water bomb, fortune teller,
  jumping frog)
- Author it end-to-end without changing the engine
- This is the real test of whether the authoring pipeline compounds

## Decisions deliberately deferred

These will be answered by prototyping with code in hand, not by design
discussion:

- Exact tray expansion interaction details
- Whether previews are visually symmetric or weighted toward next-step
- Whether tap-to-advance and tap-preview-to-focus conflict in practice
- Final symbol visual styling (line weights, colors, arrowhead shapes)
- Layer ambiguity convention details (top-layer-only indicators, x-ray lines)

## Out of scope for v1

Listed explicitly so they don't creep in:

- FOLD format support
- Animated transitions between fold states (static diagrams only)
- Library/catalog UI for multiple models (single-model app first)
- Designer-facing authoring tool
- Accounts, sharing, community features
- Localization beyond English
- Detail callouts / inset magnified views (split into separate steps if needed)
- App store distribution (deferred — Capacitor later if/when wider use earns it)

## Open process notes

- Maintain a `DESIGN.md` log alongside this doc — record decisions as they're
  made and questions as they come up. Future-you will thank present-you.
- This `PROJECT.md` is the snapshot of intent at project start. It will go
  stale; treat it as historical context, not living documentation.
