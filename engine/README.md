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

## What's built so far

End-to-end and wired into the site: three intro designs, three photo-showcase layouts, two
outro designs (`engine/blocks/`), picked per-video and per-photo by `pick.js`, rendered by
`render.js`, exported to a real downloadable MP4 at `/engine-preview` — no backend, no
AI call, runs entirely in the browser. Visually verified (headless-browser screenshots):
layout, text, and photo/caption pairing all correct across every design.

## What's not built yet

- Any audio (music bed / sound effects). `exportVideo.js` supports mixing them in, but
  there's currently no bundled, licensed music/sfx library to draw from — adding fake or
  unlicensed audio would be worse than silence, so this is left for whenever real assets
  are sourced.
- Real AI copywriting for blank content fields (right now `director.js` uses a plain,
  honest fallback — e.g. the business name — rather than calling an AI). Any future AI
  step still has to pass through the same `qa.js` gate before a video ships.
- More categories beyond retail/product showcase (e.g. a feature-list or stat-style
  block) — the block library is additive (one file + one registry line), so this is
  straightforward whenever it's wanted.
