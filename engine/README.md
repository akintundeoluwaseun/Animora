# Animora video engine (rebuild)

The old engine let AI improvise HTML/CSS per video, which produced both the mismatched
captions ("aeroplane photo under car caption") and instruction leakage ("make it look
cool" printed as on-screen text). This rebuild narrows the AI's job on purpose.

## Pieces

- **`schema.js`** — the `Brief`: content (`message`) and style (`vibe`) are separate on
  purpose; a photo and its caption are always one bound object (`assets[]`), never two
  parallel lists.
- **`blocks/`** — the hand-built block library. Each block declares its required slots
  and returns a scene (text/image/shape layers + timing) once those slots are filled. No
  AI-generated HTML — these are fixed, polished, versioned files.
- **`director.js`** — picks which blocks make up a video, in what order, with which
  theme, and fills slots strictly from the brief. Only "creative" thing it does: writes
  plain real copy for a content field the user left blank. Never touches images, never
  copies the style note into a content slot.
- **`theme.js`** — a fixed set of paired color themes, picked deterministically from the
  brief (no per-render randomness).
- **`styles.js`** — the visual style system: all 16 creative directions from the spec's
  rollout list are now shipped (luxury, minimalist, bold, commercial, cinematic, editorial,
  playful, tech, retro, streetwear, nature, gaming, corporate, festive, glitch, elegant),
  each fixing its own easing, text tracking/weight, corner-radius language, background
  treatment, scene transition, headline entrance mode, decor, and overall pacing.
  Orthogonal to `theme.js` — color and style are picked independently, so any color palette
  works with any style.
- **`transitions.js`** — the scene-to-scene transition engine. 13 of the spec's ~20 fixed,
  pre-built behaviors so far (crossfade, wipe-x/-y, zoom-push, slide-push/-push-y,
  iris-circle/-square, diagonal-wipe, corner-wipe, blur-dissolve, flash-cut) — same
  reasoning as the block library: the AI picks one via a style, it never improvises a
  transition at render time. Enter and exit for the fade-based ones always run over the
  exact same time window (a real, found-and-fixed bug: scheduling exit to finish just
  before enter starts made every crossfade dip almost to pure black at its midpoint —
  exactly the defect the spec warns against by name); flash-cut is the one deliberate
  exception (see its own comment in the file — it dips to a flash color, not black, by
  design). The clip-path/transform ones reveal the incoming scene fully opaque throughout
  (`OPAQUE_THROUGHOUT_TRANSITIONS`, now exported from `transitions.js` itself) and have no
  exit op of their own (the incoming reveal already fully covers the outgoing scene).
- **`qa.js`** — runs on every assembled plan before it's rendered: checks every slot is
  filled, text isn't too long for its box, and every photo still carries its own (not
  someone else's) caption. Fails → regenerate, never ship a broken video.
- **`render.js`** — turns a director plan into the single self-contained HTML document the
  export pipeline (`web/src/lib/exportVideo.js`) expects: one `window.__timeline` GSAP
  timeline driving every scene/layer, nothing animating on its own clock.
- **`pick.js`** — a deterministic picker used by `director.js` to choose between several
  block designs per category. Seeded from the brief's own data (business name, photo id),
  never from chance — so the same brief always renders the same way, but different
  businesses (or different photos in the same video) land on different designs.
- **`test.mjs`** — reproduces the two bugs reported (style note leaking into text; photo/
  caption cross-wiring) and proves the new pipeline can't produce them, that QA catches it
  even if something upstream tried to, and that scene design actually varies across
  businesses while staying reproducible for the same one. Run with `node engine/test.mjs`.

## Real rendered MP4 evidence (spec section 16)

The spec is explicit: "Provide actual rendered MP4 samples for review. Do not provide
static mockups as evidence of successful video generation." Verified this works, not just
in screenshots of static frames but as an actual produced file: scripted a real headless
Chrome to open the live `/engine-preview` page, fill in a brief (business name, category,
offer, cta, an uploaded photo + its own caption), pick a visual style, click Generate, wait
for the real in-browser WebCodecs export to finish, then pull the resulting MP4 blob back
out and write it to disk. Two samples produced this way (different businesses, different
visual styles, different content) — both real, valid H.264 + Opus `.mp4` files (confirmed
with `ffprobe`: correct resolution, correct duration, audio track present), with frames
pulled from the actual encoded video at scene boundaries and midpoints (not the source
HTML) confirming: no instruction leakage (the style/vibe note never appears as on-screen
text), no image/caption mismatch (the uploaded photo and its own typed caption stayed
paired through the full pipeline), and the new commercial-cta-strong beat and transition
work rendering correctly inside a real exported file, not just the dev-time HTML preview.

## What's built so far

End-to-end and wired into the site: four intro designs, three photo-showcase layouts, one
features layout, two commercial beats, three outro designs — 13 blocks total
(`engine/blocks/`), picked per-video and per-photo by `pick.js`, rendered by `render.js`,
exported to a real downloadable MP4 at `/engine-preview` — no backend, no AI call, runs
entirely in the browser. Visually verified (headless-browser screenshots): layout, text,
and photo/caption pairing all correct across every design.

The block-taxonomy categories the spec lists (opening / showcase / information /
commercial / closing) are now all represented, not just four of the five: the commercial
beat (`commercial-cta-strong`) is a short, isolated call-to-action scene inserted right
before the outro — deliberately cta-only (no offer text) so it doesn't just repeat what the
outro says right after it. One real bug found and fixed while building it: the cta's first
draft used the same 'xl' size reserved elsewhere for short 1-3 word intro hooks, paired
with a pill background — on a real multi-word cta ("Message us on WhatsApp") that wrapped
into an ugly multi-line blob with a mid-word break. Dropped to 'lg' (still prominent,
matches the scale other pill-background ctas use) and re-verified visually across styles
and both a long and a short (fallback) cta — clean pill, no broken words, in every case.

Sound is wired in too: `render.js` emits a small set of sfx events (`web/public/sfx/`:
pop, whoosh, chime) tied to specific animation moments, plus a background music bed
(`web/public/music/ambient-bed.wav`), consumed by the existing mixing/mastering code in
`web/src/lib/exportVideo.js` (unchanged). All four audio files are synthesized from scratch
(sine/noise + envelopes, generated by a script, not sourced from anywhere) — no licensing
risk, no silent placeholder. Verified they decode correctly via the real Web Audio decoder.

Kinetic typography (spec section 4) is wired in: a headline text layer reveals word-by-
word, staggered, instead of as one block — but only for the one style that calls for that
energy (`bold`'s `kineticHeadline` flag), only on `role:'headline'` text, and only
overriding a block's plain rise-fade/pop (a block's own more deliberate choice, like
intro-stacked's slide-in, is left alone). Every other style keeps the single-block
entrance. Verified visually at a moment between the two words' start times, showing one
revealed and the other not yet started — proof the stagger is real, not just a different
final frame.

A visual style system (spec section 2) is wired in too: `brief.style.visualStyle` (one of
`luxury`, `minimalist`, `bold`, `commercial` — pickable in the `/engine-preview` form, and
quietly defaulting to `commercial` if omitted or unrecognized) changes real render output,
not just a label — easing curves, text weight/tracking, corner radius, background
treatment (flat / gradient-drift / vignette), scene transition, and overall pacing all move
together per style. Each of the 4 styles now has its own distinct transition: `luxury` →
`iris-circle` (a slow spotlight reveal matching its slower pace), `minimalist` → `wipe-x`,
`bold` → `zoom-push`, `commercial` → `slide-push` (a brisk retail cut). Verified with both
automated tests (every style produces genuinely different HTML; the same style is always
reproducible) and visual screenshots of the same business across all 4 styles, plus
high-contrast control renders of iris-circle and slide-push confirming a true circle and a
true edge-to-edge push with no gap or dip.

A second typography animation mode (spec section 4) is wired in: counters. When an offer
actually has a number in it ("10% off", "35% off everything today"), `commercial-count-up`
(the second design in the commercial category) animates that exact number counting up from
0 to its real value — read straight out of the real offer text, never invented — with a
quick fade-in alongside the count. When the offer has no number at all, it falls back to a
plain static reveal of the whole offer, rather than a broken or fabricated counter. Verified
visually at an early and a late point mid-count (showing a partial, genuinely-climbing
value, not a jump) and that it settles on the exact real number at the end.

## What's not built yet

- Word-stagger, count-up, char-reveal (SplitText), and mask-reveal (a panel wiping off a
  fully-formed headline) are all shipped now. Still open: a few more non-headline
  typography modes the spec gestures at beyond these four — `applyKineticHeadline` in
  `render.js` is the one seam to extend for a new headline mode; count-up's pattern (a
  dedicated `anim.in.kind`, special-cased early in the per-layer animation loop) is the
  template for a new non-headline one.
- All 16 visual-style families from the spec are shipped. (Note: "commercial" is both a
  visual-style name in `styles.js` and a block-category name in `blocks/index.js` — same
  word, two different, unrelated axes: one is creative direction, the other is what kind of
  scene a block is. Worth double-checking which one a future change means.)
- 13 of the spec's ~20 scene transitions are shipped (see `transitions.js`'s own header
  comment for the current list) — still room for a handful more (e.g. a venetian-blinds
  sweep, a radial/clock wipe) whenever there's a reason to; `styles.js` is additive, so
  wiring a new one into a style is a one-line change once it exists.
- A second music bed / more sfx variety (there's one of each right now, used in every
  video) — easy to add once there's a reason to (e.g. a "mood" selector).
- Real AI copywriting for blank content fields (right now `director.js` uses a plain,
  honest fallback — e.g. the business name — rather than calling an AI). Any future AI
  step still has to pass through the same `qa.js` gate before a video ships.
- More categories beyond retail/product showcase (e.g. an animated-stats or testimonial
  block) — the block library is additive (one file + one registry line), so this is
  straightforward whenever it's wanted.
