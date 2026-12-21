# Engine stack decision (rebuild, Dec 2026)

Per the rebuild spec: pick a coherent stack, state what each piece is responsible for,
and justify what was deliberately left out. Chosen after inspecting the 4 most relevant
of the 9 named skill repos directly (gsap-skills, remotion-skills, hyperframes,
animation-forge) — installation via `npx skills add` was blocked by this environment's
own safety tooling, so repos were cloned and read as source instead, which the spec
itself allows as a fallback.

## In

- **GSAP core** — the one deterministic timeline. Every animation in every exported
  video is driven by seeking one `gsap.timeline({paused:true})`, which is what makes a
  frame-by-frame, seekable, screenshot/video-capturable export possible at all. Already
  proven working end-to-end (real MP4s, verified by extracting and inspecting frames).
- **GSAP's official plugins — SplitText, DrawSVG, MorphSVG, Flip, CustomEase** — all of
  these were paid "Club GSAP" add-ons until Webflow's acquisition of GreenSock made the
  entire library free, including commercial use, confirmed directly against gsap.com's
  license and the public npm package contents (not assumed). They cover most of the
  spec's "25 primitives" list — real text splitting (vs. a hand-rolled word-split),
  shape morphing, SVG path-draw animations, layout transitions, custom eases — without a
  second animation engine or rendering paradigm. Vendored into `web/public/vendor/gsap/`
  and `_devtools/`; not yet wired into any block (next step).
- **Native SVG** (`<clipPath>`, `<path>`, `attr:` tweens) for mask-based transitions and
  reveals, instead of CSS-only `clip-path` strings — more robust and composes with
  MorphSVG for organic (non-circular) shapes later.
- **Puppeteer-core + headless Chrome** for the real MP4 export pipeline. Already built,
  already validated against actual rendered/encoded video frames (ffprobe + ffmpeg frame
  extraction), already does everything the spec's Phase 9 QA loop asks for.

## Deliberately left out (spec explicitly warns against integrating everything)

- **Remotion** (as a framework) — a different, heavier composition model
  (React-component-based, normally server-rendered) that would mean rewriting the
  project's structure for capability GSAP + native SVG already cover here.
- **Three.js / PixiJS / Motion Canvas** — a second rendering paradigm (WebGL/canvas)
  alongside the existing DOM+GSAP one; the spec's 25 primitives are overwhelmingly
  achievable in DOM/SVG/CSS without one, and adding one means two things to keep in sync
  frame-by-frame instead of one.
- **Motion (Framer Motion) / Anime.js** — redundant with GSAP, which is already the
  proven, working timeline engine; two animation libraries driving the same document is
  exactly the "redundant animation engines" the spec says to avoid.
- **Lottie** — for importing externally-authored After Effects animations; nothing in
  this pipeline is AI-authored that way (everything is a structured spec rendered live).
- **Mediabunny / ffmpeg.wasm** — the existing browser capture → encode path (already
  shipping real H.264/Opus MP4s) covers this; adding a second encode path with no proven
  gap to fill is pure bundle weight.
- **Playwright** — puppeteer-core already drives the same real Chrome for every
  screenshot/export check this project does; swapping test-automation libraries with no
  capability gap isn't worth the churn right now.

## A real, environment-level finding worth recording here

Rendering a plain CSS gradient (no app code at all) at 1080x1920 in this sandbox's
headless/no-GPU Chrome produces visible banding — confirmed with a bare minimal
reproduction, and present even in a sample shipped before this round of changes (just
harder to see on a very dark palette). This is a software-rasterizer limitation of this
*build/test* environment, not a defect introduced by any block or style here. A static
film-grain overlay (`style.filmGrain`, luxury on) dithers it away regardless of cause,
and is worth keeping even where it's not needed for that, since real film grain is
already on the spec's own primitive list.
