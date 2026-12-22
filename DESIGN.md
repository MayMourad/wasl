---
name: WASL | وصل
description: The Majlis, an Al Dhafra demand-to-delivery engine drawn as a majlis in plan, its seats and plan woven in Al Sadu.
colors:
  parchment: "#faf5ec"
  porcelain: "#ffffff"
  aubergine: "#392c40"
  terracotta: "#965341"
  olive: "#626b46"
  sandstone: "#c9a778"
  slate: "#6c656b"
  olive-mist: "#e5e8db"
  clay-wash: "#efdfd6"
  soft-sand: "#eee5d6"
  warm-border: "#e3dcd3"
  terracotta-deep: "#7d4434"
  sandstone-deep: "#75572c"
  olive-deep: "#4d5536"
  border-strong: "#a99f95"
  danger: "#8f2f2a"
typography:
  room-title:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 0.9rem + 1.9vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.032em"
  page-title:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 1.2rem + 2.6vw, 3.6rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 1.2rem + 2vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.028em"
  room-name:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 1rem + 2vw, 2.6rem)"
    fontWeight: 600
    letterSpacing: "-0.025em"
  lede:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    letterSpacing: "0em"
  engine-value:
    fontFamily: "IBM Plex Mono, IBM Plex Sans Arabic, ui-monospace, monospace"
    fontSize: "1.1875rem"
    fontWeight: 500
    fontFeature: "\"tnum\" 1"
  engine-note:
    fontFamily: "IBM Plex Mono, IBM Plex Sans Arabic, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
  tagline:
    fontFamily: "Cormorant Garamond, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.6rem, 1rem + 6vw, 7.2rem)"
    fontWeight: 500
rounded:
  xs: "2px"
  control: "3px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  s-10: "144px"
  gutter: "clamp(20px, 3.2vw, 48px)"
  wall: "14px"
components:
  seat:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.aubergine}"
    rounded: "{rounded.control}"
    padding: "8px 12px 9px"
  pull:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.aubergine}"
    rounded: "{rounded.control}"
    padding: "6px 12px"
    height: "36px"
  pull-pressed:
    backgroundColor: "{colors.aubergine}"
    textColor: "{colors.parchment}"
  doorway-cta:
    backgroundColor: "{colors.aubergine}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
    height: "52px"
  doorway-cta-hover:
    backgroundColor: "{colors.terracotta-deep}"
  plan-card:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.aubergine}"
    padding: "clamp(14px, 1.5vw, 22px) clamp(16px, 1.8vw, 26px)"
  option-bar:
    height: "22px"
  loom-step-swatch:
    height: "72px"
  loom-step-swatch-active:
    height: "88px"
  tab-selected:
    backgroundColor: "{colors.aubergine}"
    textColor: "{colors.parchment}"
  input:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.aubergine}"
    rounded: "{rounded.control}"
---

# Design System: WASL | وصل

## Overview
**Creative North Star: "The Majlis"**

WASL is drawn as an Emirati majlis seen from above. The landing room is an architect's plan: hatched poché walls, seven Al Dhafra communities seated as long cushions along three walls, a carpet floor in the middle where the engine's delivery plan is woven, and a doorway cut into the south wall that leads into the guided demo. Every surface off the landing is a room off that majlis, and carries a small plan of where it sits.

The material is Al Sadu weaving, authored rather than borrowed: four small motif tiles (teeth, eyes, chevron, twill) are used as CSS masks so any palette colour can be woven through them. Weave is never decoration on top of data; it is the data's surface. A seat's eye band tightens as its unmet demand grows, an option's weft runs to the length of its delivery score, a failed check is a cut thread. Numbers stay live from the engine on every render.

The room is light, warm and drawn: parchment ground, aubergine ink, hairline construction, soft ambient lift on the few objects that sit on the floor. It rejects the ed-tech default (headline left, screenshot right, feature cards), the v0.3 look (italic serif accents, tracked eyebrows, stat rows), and anything dark or techy.

**Key Characteristics:**
- A north-up plan: room geometry never mirrors; only the reading blocks inside it follow the language direction.
- Motifs as masks: teeth (dhurs al-khail) at edges, eyes (eyoun) for density, chevron (shajarah) toward the room, twill as ground.
- Density is the state: tighter weave and heavier threads mean more unmet demand.
- Knots, not bullets: status and position markers are squares turned 45 degrees.
- Plex Sans speaks, Plex Mono reports what the engine computed, Cormorant appears for one bilingual line.

## Colors
The fixed "Contemporary Heritage" palette, woven: aubergine ink on parchment, with terracotta, olive and sandstone as thread colours and three derived deep tones for text-weight use.

### Primary
- **Deep Aubergine** (#392c40): All ink, walls and hatching, primary buttons and pressed controls, the selected tab, header and doorway selvedges, the demo strip ground. The colour of the room's construction.
- **Muted Terracotta** (#965341): The accent thread. Carpet selvedges, the page-head selvedge, the hybrid option's weft, the loom shuttle, nav knots, focus ring, caret and accent-color. Also Madinat Zayed's seat tone.
- **Terracotta Deep** (#7d4434, 6.4:1 on parchment): Terracotta at text weight: the leading DSS value, the "Recommended" flag, accent phrases in titles, hover state of every aubergine button, the current room's outline in the room plate.

### Secondary
- **Desert Olive** (#626b46): The local option's weft, the ESS segment of the decision strip, Al Sila's seat tone.
- **Olive Deep** (#4d5536): Taut (passing) check threads and their state label; Ghayathi's seat tone.
- **Sandstone** (#c9a778): Chevron bands on every cushion, the pressed pull's knot, link underlines, selection highlight (55% mix), the demo-strip knot.
- **Sandstone Deep** (#75572c, 4.6:1 on parchment): Sandstone at text weight: the centralised option's weft, the CES strip segment, slack (unknown) check threads; Al Mirfa and Liwa seat tones.

### Neutral
- **Parchment** (#faf5ec): The page and room ground; text colour on aubergine.
- **Porcelain** (#ffffff): Objects on the floor: seats, the plan card, pulls, inputs, tables, the evidence ledger band.
- **Soft Sand** (#eee5d6): The twill-sand carpet ground (with sandstone twill at 30%) under the floor and page heads; table header rows.
- **Warm Slate** (#6c656b): Secondary text, seat counts' captions, notes, unravelled options.
- **Clay Wash** (#efdfd6): Honesty notes, accent callouts, room-row hover.
- **Olive Mist** (#e5e8db): Formula chips in the loom read-out; the credits band.
- **Warm Border** (#e3dcd3) and **Border Strong** (#a99f95): Hairlines between rows and around cards; control outlines at 3:1.
- **Danger** (#8f2f2a): Cut (failed) checks and the "infeasible" note only.

### Named Rules
**The Seat Tone Rule.** Each community owns one tone for the session (Al Sila olive, Dalma aubergine, Al Dhannah terracotta-deep, Al Mirfa and Liwa sandstone-deep, Ghayathi olive-deep, Madinat Zayed terracotta); its eye band, count, warp thread and the floor read-out all take that tone, and choosing the seat floods the read-out with it.

**The Model Thread Rule.** Delivery models are always the same thread: centralised sandstone-deep, local olive, hybrid terracotta, on the floor, in the planner and in the decision strip.

## Typography
**Reading and heading font:** IBM Plex Sans with IBM Plex Sans Arabic (system-ui fallback), for every heading, label and paragraph.
**Engine font:** IBM Plex Mono with tabular figures, for values the engine computed and annotations on the plan.
**Tagline font:** Cormorant Garamond Medium Italic, for the bilingual tagline "Knowledge beyond distance." / المعرفة تتجاوز المسافات in the footer.

### Hierarchy
- **Room title** (600, clamp 1.9rem to 2.75rem, 1.02, -0.032em, balanced): The landing's floor heading.
- **Page title** (600, clamp 2.1rem to 3.6rem, 1.02, -0.03em): Module page heads, beside the room plate.
- **Headline** (600, clamp 1.9rem to 3rem, 1.05, -0.028em): Section heads such as the loom, ledger, rooms and credits.
- **Room name** (600, clamp 1.6rem to 2.6rem, -0.025em): The rows of rooms off the majlis.
- **Lede** (400, 1.1875rem, 52 to 56ch): Section and page intros in slate.
- **Body** (400, 1rem, 1.6): Running text; the floor lede holds 46ch at 1.5.
- **Label** (600, 0.875rem, no tracking, sentence case): Field labels, captions, option and loom-step names, seat names at 1rem.
- **Engine value** (Plex Mono 500, 1.1875rem, tabular): Seat unmet counts, option DSS, ledger figures use Plex Sans 500 tabular at display size.
- **Engine note** (Plex Mono 400, 0.6875rem): Priority rank on seats, the plan's "Delivery plan" line, check-state words, loom step numbers, map axis and scale labels, the synthetic-data selvedge, formula chips at 0.875rem.

### Named Rules
**The Mono Means Computed Rule.** Plex Mono marks what the engine produced or what the plan annotates; prose, headings and labels never wear it as a costume.

**The One Serif Line Rule.** Cormorant italic is reserved for the bilingual tagline; headings, results and accent phrases speak in Plex, with emphasis carried by terracotta-deep.

## Layout
The landing room is a three-by-three grid: side walls clamp(132px, 12vw, 176px), the floor takes the rest, with a gap of clamp(10px, 1.2vw, 18px) and padding of the wall (14px) plus 10px. Its height is min(100svh - 104px, 820px). Four seats run west to east along the top (coast), Ghayathi on the west wall, Madinat Zayed on the east wall, Liwa in the south-east of the bottom row; the doorway fills the rest of the south wall (up to 75% less 12px).

The floor splits 1.22fr copy to 1fr plan card, collapsing to one column below 1180px. Sections below the room use padding of clamp(64px, 7vw, 128px) and the page gutter clamp(20px, 3.2vw, 48px); section heads are a two-column grid (title, lede) aligned to the end. Spacing is a 4-based scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 144). Container 1360px; narrow 780px; header 60px.

### Named Rules
**The North-Up Rule.** The plan is drawn north-up in both languages: `.majlis` is fixed `direction: ltr` so seats keep their geographic walls, while the floor copy, doorway, selvedge and seat text switch to `rtl` in Arabic. Hover offsets and arrows mirror; geography does not.

**The Flattened Room Rule.** At 880px and below the plan stops being a plan: the grid becomes two columns, seat wrappers dissolve (`display: contents`), the floor and the doorway lead, seats follow as a two-up list with horizontal bands, warp threads, door swing and threshold are hidden, the CTA spans the full width, pulls stack one per row, and the loom becomes a vertical list with 40px swatches. The wall thins to 10px.

## Elevation & Depth
Depth is drawn, not lit: hairlines and poché build the plan, and only the objects resting on the floor (seats, the plan card, the doorway button) carry a soft ambient lift with negative spread. No hard offset shadows, no glow.

**Shadow Vocabulary**
- **Seat rest** (`0 1px 0 rgba(57,44,64,.06), 0 6px 16px -10px rgba(57,44,64,.35)`): cushions on the floor.
- **Seat lifted** (`0 1px 0 rgba(57,44,64,.06), 0 14px 24px -14px rgba(57,44,64,.45)`): hover, with a 2px rise.
- **Seat chosen** (`0 0 0 2px <seat tone>, 0 14px 26px -14px rgba(57,44,64,.5)`): pressed seat, ringed in its own tone.
- **Plan card** (`0 1px 0 rgba(57,44,64,.05), 0 22px 40px -30px rgba(57,44,64,.55)`): the woven plan on the carpet.
- **Doorway** (`0 10px 22px -12px rgba(57,44,64,.7)`): the primary CTA; the header's demo pill uses `0 8px 18px -12px rgba(57,44,64,.8)`.
- **Header scrolled** (`0 10px 24px -22px rgba(57,44,64,.6)`).

## Shapes
Near-square everywhere: 3px on buttons, seats, pulls, inputs; 2px on tags, badges and callouts; 0 on tabs and on every knot. The one recurring non-rectangle is the knot, a square rotated 45 degrees (7px on nav, flags, waiting seats and eyebrow flags; 9px on pull toggles and warp origins; 6.4px on map points). The door swing is a 110px-radius dashed arc. The loom shuttle is a clipped hexagon (44 by 10px).

### Motif system
Motifs live in `src/modules/majlis/sadu/` as black-on-transparent SVG tiles and are applied as `mask-image` over a solid `background` of a palette colour:
- **Teeth, dhurs al-khail** (12 by 8, vertical 8 by 12): edge selvedges. Header 9 by 6px at 85% aubergine; page head 12 by 8px terracotta; carpet edges 8px terracotta on four sides (mirrored on the far sides); the wall side of each cushion in aubergine.
- **Eyes, eyoun** (16 by 16 diamond with centre and corner squares): density. The middle band of each cushion; the weft of each option (13px, between 4px solid selvedges); the ACI strip segment (14px).
- **Chevron, shajarah** (12 by 10, vertical 10 by 12): the room-facing band of each cushion in sandstone; the ESS strip segment.
- **Twill** (6 by 6 diagonal): the ground. `twill-sand.svg` (soft sand with 30% sandstone) carpets the floor and page heads; plain twill thickens the leading option's weft and fills loom steps.

### Named Rules
**The Mask Rule.** A motif is a tile used as a mask over a palette colour, never a coloured image; new surfaces reuse the four tiles and pick the colour from the palette.

**The Density Is State Rule.** Weave density encodes need: a seat's eye tile shrinks from 22px to 11px as unmet requests rise toward 30, its warp thread thickens from 1.1px to 3.7px, a seat with no unmet demand sends a slack dashed thread (2 5), and map demand diamonds grow in area with recorded requests, filled with an 8px eye pattern.

## Components

### Seat
A Sadu-banded cushion that is a button. Porcelain, 1px aubergine-at-55% border, 3px corners, three bands ordered from the wall inward: teeth (8px, aubergine), eyes (18px, or 22px on side walls, in the seat tone), chevron (8 to 10px, sandstone). Text: name (Plex Sans 600, 1rem), the other language's name (0.75rem slate), unmet count (Plex Mono 500 1.1875rem in the seat tone) with "unmet" caption, and priority rank in Plex Mono. Hover lifts 2px; `aria-pressed="true"` rings it in its tone; focus is a 2px terracotta outline offset 3px. Seats with waiting requests show a 7px knot at the inner corner that breathes. Each seat carries a visually hidden total of requests.

### Warp thread
An SVG cubic curve from the seat's inner edge to the nearest edge of the plan card, in the seat tone at 78% opacity with round caps, a 9px parchment knot at its origin and a 2.6px landing point. Threads are drawn in Regional Priority order. Choosing a seat thickens its thread by 1px, fills its knot and dims the others to 22%. Decorative (`aria-hidden`); hidden at 880px and below.

### Woven option bar
One row per delivery model: name (6.5rem), bar, DSS (3.6rem, Plex Mono). The bar is a loom of 1px warp lines every 6px; the weft (model colour, eye mask between 4px selvedges) grows to the DSS as a percentage.
- **Lead:** 5px selvedges plus a twill fill under the eyes, DSS in terracotta-deep, and a knotted "Recommended" (or "Provisional") flag in the meta line.
- **Unravelled:** when the scenario is infeasible, the weft keeps the base run's length but loses its weft, leaving 1.5px loose warp ends every 5px at 60% opacity; name and DSS turn slate with a 1px strike-through, DSS reads "—", and "infeasible" appears in danger red.

### Pull toggle
A knotted what-if control in a two-column grid. Porcelain, 1px border-strong, 3px corners, min-height 36px, a 9px outlined knot. Hover darkens the border to aubergine. Pressed (`aria-pressed`): aubergine ground, parchment text, the knot fills sandstone and turns to 225 degrees. Only one pull is active; pulling again releases it. Each pull reruns the planner with one real demo constraint.

### Check threads
The leading scenario's mandatory checks as a row of 6 by 24px threads in the `<details>` summary: **taut** is a straight olive-deep line, **slack** a sandstone-deep wave, **cut** a danger-red line with a 6px gap. The expanded list pairs each check with its state word (taut, slack, cut) in Plex Mono at the same colour, on dotted warm-border rules, scrolling past 200px. The summary always states the tally in words.

### Loom step
The nine engine steps as one unbroken band of nine equal columns. Each step is a button: a 72px swatch masked in its motif (teeth 18 by 12, eyes 18, chevron 14 by 12, twill 8) in its tone at 50%, step number in Plex Mono, name in Plex Sans 600. Hover raises the swatch to 80%; pressed raises it to 100% and 88px. A terracotta shuttle rides above the band to the chosen step. The read-out below (1.5px aubergine top rule) gives the step, its description and, for steps 2, 3, 4 and 8, its formula in a Plex Mono olive-mist chip, always LTR.

### Room plate
A 96 by 64px wayfinding plan beside each module page title: the majlis in the centre, six rooms around it with their doors cut in parchment. The current room fills with a 45-degree terracotta twill and a 1.8px terracotta-deep outline; the others stay in 45% aubergine outline; a terracotta knot marks the majlis. Decorative. The page head sits on twill-sand and ends in a terracotta teeth selvedge.

### Doorway CTA
The south wall's opening: a dashed door-swing arc, a threshold drawn as two 1.5px jambs, and the primary link "Run the live demo". Aubergine, parchment text, Plex Sans 600 1rem, min-height 52px, 12px 22px padding, 3px corners, a 20px arrow that flips in RTL. Hover turns terracotta-deep and rises 1px; focus is a 2px terracotta outline offset 3px. A slate note and two secondary links (sandstone underline at 4px offset) sit beside it.

### Decision-strip segments
In the planner and demo, each score component is woven in its own motif on a 30px loom track: ACI in aubergine eyes (14px, 6px selvedges), ESS in olive chevron (12 by 10), CES in sandstone-deep teeth (12 by 8, 7px selvedges). Segments are separated by 2px parchment, labelled in 9.5px text on a parchment chip, grow in width over 0.95s, and non-leading rows sit at 50%.

### Navigation and atoms
Header links are plain Plex Sans 500; the active or hovered link grows a 7px terracotta knot beneath it. Primary buttons are aubergine turning terracotta-deep. Tabs sit on a 1.5px aubergine rule with square corners; the selected tab is aubergine with parchment text. Inputs are porcelain with border-strong outlines and a 2px terracotta focus ring. Status flags above a result are sentence-case Plex Sans 600 in terracotta-deep with a 7px knot.

### Motion
Durations: 160ms, 280ms, 700ms and 900ms tokens; easing `cubic-bezier(0.16, 1, 0.3, 1)` for things that settle and `cubic-bezier(0.22, 0.61, 0.36, 1)` as the standard.
- **Intro draw:** one frame after mount the room becomes woven. Each warp thread draws over 1.5s, staggered 0.2s + 0.16s per seat in priority order; slack threads fade in over 0.8s from 0.6s; landing points appear at 1.2s; option wefts grow over 1.1s with 0, 80 and 160ms stagger.
- **Re-weave:** a pull reruns the engine and every weft transitions to its new length over 1.1s; lead and unravelled states swap; eye density eases over 0.8s; the verdict and read-out are `aria-live="polite"`.
- **Ambient:** waiting knots breathe between 25% and 100% opacity over 3.8s.
- **Small state:** pull knot 0.45s rotation, nav knot 0.35s scale, loom shuttle 0.7s, swatch height 0.5s, seat lift 0.5s, room-row slide 8px over 0.5s.
- **Reduced motion:** all duration tokens drop to 0ms; threads render fully drawn at 78% (slack at 70%), knots stop breathing at 80%, and weft, eye, seat, knot, shuttle and swatch transitions are removed. The finished cloth is shown, never a half-woven one.

### Accessibility
Seats, pulls and loom steps are real buttons with `aria-pressed`; the room is a labelled group; the floor title is the page's `h1`. Weave, threads, plates, door swing and the north arrow are `aria-hidden`; every state they show is also written as text (counts, ranks, DSS, "infeasible", taut/slack/cut, tally). Focus is a visible 2px terracotta outline on every control. Deep tones exist so terracotta and sandstone meet AA as text; control outlines meet 3:1. Formulas stay LTR inside Arabic. Synthetic data is labelled in the plan's selvedge.

## Do's and Don'ts

### Do:
- **Do** weave new motif surfaces with the four tiles in `src/modules/majlis/sadu/` as masks over a palette colour.
- **Do** let density, thread weight and weft length carry engine state, and write the same state in text beside it.
- **Do** keep plans north-up: fix the drawing's direction to LTR and switch only the reading blocks to RTL.
- **Do** use terracotta-deep (#7d4434), sandstone-deep (#75572c) and olive-deep (#4d5536) whenever those hues carry text or thin strokes.
- **Do** mark status and position with a knot: a square rotated 45 degrees.
- **Do** keep corners near-square: 3px on controls, 2px on tags and callouts.
- **Do** render the finished cloth under reduced motion.

### Don't:
- **Don't** set headings, results or accent phrases in Cormorant italic; it belongs to the bilingual tagline.
- **Don't** put prose, headings or labels in Plex Mono.
- **Don't** add tracked uppercase kickers above headings; a status flag is sentence-case Plex Sans with a knot and names a real state.
- **Don't** mirror the room, the map or the room plate in Arabic.
- **Don't** show unmet demand as glowing blobs or gradients; tighten the weave instead.
- **Don't** use hard offset shadows or glows; lift is ambient with negative spread, and only for objects on the floor.
- **Don't** introduce colours outside the palette and its three derived deep tones.
