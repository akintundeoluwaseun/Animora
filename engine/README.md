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
- **`test.mjs`** — reproduces the two bugs reported (style note leaking into text; photo/
  caption cross-wiring) and proves the new pipeline can't produce them, and that QA
  catches it even if something upstream tried to. Run with `node engine/test.mjs`.

## What's built so far

One full category end-to-end: `intro-reveal` → `product-showcase` (one per photo) →
`outro-cta`. This is intentionally small — the plan is to prove this slice is solid
before growing the block library.

## What's not built yet

- The actual visual renderer (turning a scene's layers into real GSAP/HTML and capturing
  it to MP4 — the capture/export side of this already exists and works in
  `web/src/lib/exportVideo.js`; what's missing is the piece that turns a scene object
  into the HTML/CSS/GSAP timeline the capturer films).
- Real AI copywriting for blank content fields (right now `director.js` uses a plain,
  honest fallback — e.g. the business name — rather than calling an AI).
- More blocks/categories beyond retail/product showcase.
- Wiring this into the website (Studio.jsx) and a way to run it server-side or on-device.
