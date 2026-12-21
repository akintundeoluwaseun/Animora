// Turns a director plan (theme + scenes of layers) into the single self-contained HTML
// document the capture pipeline expects: it loads this in a hidden iframe and drives
// animation by calling `window.__timeline.seek(t)` frame by frame, so everything here
// must be driven by ONE GSAP timeline assigned to `window.__timeline` — nothing may
// animate on its own clock (setTimeout/CSS transitions/CSS @keyframes), or it will be
// out of sync with the frames being captured.

import { resolveStyle } from './styles.js';
import { resolveTransition, OPAQUE_THROUGHOUT_TRANSITIONS } from './transitions.js';
import { decorHtml } from './decor.js';

// vmin (% of whichever of width/height is smaller), not vw: a vw value tuned for a tall
// 1080x1920 frame comes out roughly twice too large on a 1920x1080 landscape frame, since
// vw tracks width alone. vmin keeps text proportionate across every aspect ratio.
const FONT_SIZE = { xl: '9vmin', lg: '6.2vmin', md: '4.6vmin', sm: '3.6vmin' };

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// shared between layerHtml (building the spans) and the per-layer animation loop
// (tweening each one) — kept as one function so the two can never disagree on what
// counts as a "word".
function splitWords(text) {
  return String(text).split(/\s+/).filter(Boolean);
}

// Applies a style's "kineticHeadline" preference (spec section 4) by swapping a headline
// text layer's entrance to word-stagger — only for role:'headline' text layers, only when
// the style asks for it, and only if the block didn't already pick something more
// specific (so a block's own deliberate choice is never silently overridden). Returns a
// new layer object; never mutates the block's own plan object, which may be reused
// (e.g. by test.mjs rendering the same plan at multiple styles).
function applyKineticHeadline(layer, style) {
  if (layer.type !== 'text' || layer.role !== 'headline') return layer;
  if (layer.anim?.in?.kind !== 'rise-fade' && layer.anim?.in?.kind !== 'pop') return layer;
  // "charReveal" (luxury): a slow, restrained per-character blur+fade-in, built with the
  // real GSAP SplitText plugin — distinct from "kineticHeadline" (bold)'s word-stagger,
  // because luxury's whole personality (see styles.js) is restraint: no bounce, no
  // punchy word-by-word energy, just a soft, editorial reveal letter by letter.
  if (style.charReveal) return { ...layer, anim: { ...layer.anim, in: { ...layer.anim.in, kind: 'char-reveal' } } };
  // "maskReveal" (corporate): a solid panel covers the headline from the instant it's
  // visible, then wipes away to reveal text that was there, fully formed, the whole time —
  // distinct from every other headline mode here, which all build the text up (by word,
  // by character, by rise/pop). A case-study/corporate-deck staple: confident and exact,
  // not "animated text" so much as "a cover being pulled off something already finished".
  if (style.maskReveal) return { ...layer, anim: { ...layer.anim, in: { ...layer.anim.in, kind: 'mask-reveal' } } };
  if (style.kineticHeadline) return { ...layer, anim: { ...layer.anim, in: { ...layer.anim.in, kind: 'word-stagger' } } };
  return layer;
}

// Swaps an underline bar's plain "wipe-x" (scaleX 0->1 on a solid div) for a real animated
// stroke "draw-on" reveal, using the vendored-but-previously-unused DrawSVGPlugin — found
// in the reference motion-graphics ads as a recurring technique (a logo or divider line
// drawing itself in), and genuinely different from a scaled rectangle: a drawn line can
// read as a deliberate pen-stroke, which fits a restrained/editorial brief far better than
// a bar sliding open. Only for styles that opt in, and only for the specific bar+underline
// shape layerHtml knows how to render as an SVG line (see layerHtml above) — every other
// shape keeps its existing wipe-x rectangle untouched.
function applyDrawOnUnderline(layer, style) {
  if (layer.type !== 'shape' || layer.role !== 'underline' || layer.shape !== 'bar') return layer;
  if (layer.anim?.in?.kind !== 'wipe-x') return layer;
  if (!style.drawOnUnderline) return layer;
  return { ...layer, anim: { ...layer.anim, in: { ...layer.anim.in, kind: 'draw-line' } } };
}

// clamp a block-authored font-weight by the active style's weightBoost (e.g. luxury
// trims weight down for an editorial feel; bold pushes it up) without ever leaving the
// 400-900 range CSS actually supports.
function styledWeight(weight, style) {
  return Math.max(400, Math.min(900, Math.round((weight || 700) + (style.weightBoost || 0))));
}

// Lightens (positive percent) or darkens (negative) a '#rrggbb' hex color. Used for the
// glossy-button gradient and glow treatments below — these need a lighter/darker variant
// of whatever accent color the plan's theme already picked, never a hardcoded color of
// their own (same "never invent a color outside theme.js" discipline as decor.js).
function shadeColor(hex, percent) {
  const h = String(hex).replace('#', '');
  if (h.length !== 6) return hex;
  const num = parseInt(h, 16);
  let r = (num >> 16) + Math.round(255 * (percent / 100));
  let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
  let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function layerHtml(layer, i, sceneIdx, style, theme) {
  const id = `l-${sceneIdx}-${i}`;
  // Centering is done by GSAP (xPercent/yPercent, set once below), not by a CSS
  // `transform`, because any GSAP tween on this element (x, y, scale...) replaces the
  // whole transform rather than composing with a plain CSS one.
  const posStyle = `left:${layer.position.x};top:${layer.position.y};`;
  if (layer.type === 'text') {
    const f = FONT_SIZE[layer.style.size] || FONT_SIZE.md;
    // optional chip/card look (used by some blocks for tags, CTAs, bordered offers) — a
    // plain text layer (no bg/border) renders exactly as before. A style with `glass`
    // (luxury) overrides a chip's flat color with a frosted/translucent panel instead —
    // except a cta pill, which stays a bold, legible, unambiguously-tappable-looking solid
    // color on purpose (a frosted "buy now" button reads as hesitant, not premium).
    const useGlass = style.glass && layer.style.bg && layer.role !== 'cta';
    // Glossy CTA (found by watching the reference motion-graphics ads supplied this
    // session): a flat solid button color reads noticeably flatter than the glossy,
    // lit-from-above gradient fills real ad/app buttons use. A light-to-base vertical
    // gradient plus a soft inner top highlight simulates a glossy, slightly-3D surface
    // without an actual 3D renderer — it's just a `background`/`box-shadow` value, nothing
    // GSAP ever touches directly, so it composes with every existing transform/animation.
    const useGlossyCta = style.glossyCta && layer.role === 'cta' && layer.style.bg;
    // Glow halo: a soft, colored, blurred halo behind a headline/hook/cta — another
    // pattern several reference ads leaned on heavily. A box-shadow (not a filter:blur on
    // the element, which would blur the TEXT too) keeps text crisp while the glow sits
    // behind it. box-shadow accepts a comma-separated list, so this composes with the
    // glossy-CTA shadow below instead of fighting it.
    const wantsGlow = style.glowHalo && (layer.role === 'headline' || layer.role === 'hook' || layer.role === 'cta');
    const glowColor = theme?.accent || '#9aa0ff';
    const glowShadow = wantsGlow ? `0 0 ${layer.role === 'cta' ? '28px' : '46px'} ${glowColor}55` : '';

    let bg = '';
    if (useGlossyCta) {
      const shadows = [
        'inset 0 1px 0 rgba(255,255,255,0.45)',
        'inset 0 -2px 4px rgba(0,0,0,0.18)',
        `0 6px 18px ${layer.style.bg}66`,
        glowShadow,
      ].filter(Boolean).join(', ');
      bg = `background:linear-gradient(180deg, ${shadeColor(layer.style.bg, 22)} 0%, ${layer.style.bg} 55%, ${shadeColor(layer.style.bg, -12)} 100%);box-shadow:${shadows};`;
    } else if (useGlass) {
      const shadows = ['inset 0 1px 0 rgba(255,255,255,0.25)', '0 8px 30px rgba(0,0,0,0.25)', glowShadow].filter(Boolean).join(', ');
      bg = `background:rgba(255,255,255,0.08);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:${shadows};`;
    } else if (layer.style.bg) {
      bg = `background:${layer.style.bg};${glowShadow ? `box-shadow:${glowShadow};` : ''}`;
    } else if (glowShadow) {
      // a glow with no background of its own (e.g. a plain headline, no chip) — still
      // valid: the halo then sits directly behind the bare text.
      bg = `box-shadow:${glowShadow};`;
    }
    const border = useGlass ? 'border:1px solid rgba(255,255,255,0.18);' : layer.style.border ? `border:${layer.style.border};` : '';
    // the active style scales every block-authored corner radius by the same factor, so
    // "shape language" (sharp vs. heavily rounded) is consistent across every block
    // without each block having to know which style is active.
    const radius = layer.style.radius != null ? `border-radius:${Math.round(layer.style.radius * style.radius)}px;` : '';
    const padding = layer.style.bg || layer.style.border ? 'padding:0.5em 1em;' : '';
    const weight = styledWeight(layer.style.weight, style);
    // metallic/gradient text fill (luxury): only for a style that asks for it, only on
    // headline-ish roles, and only when the layer has no chip/pill background of its own —
    // background-clip:text and a separate panel background would otherwise fight over the
    // same `background` property.
    const useMetallic = style.metallicText && !layer.style.bg && (layer.role === 'headline' || layer.role === 'hook');
    const colorCss = useMetallic
      ? `background:linear-gradient(135deg, #fff 0%, ${layer.style.color} 55%, #fff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;`
      : `color:${layer.style.color};`;
    // kinetic typography (spec section 4): "word-by-word reveals". Each word gets its own
    // span (and its own GSAP tween, built in the main animation loop below) instead of
    // the layer animating in as one block of text. The outer div itself is never
    // animated in this mode — it's just a static positioning/sizing wrapper — so it's
    // rendered already visible; only the words inside carry the entrance.
    // count-up (spec section 4: counters): starts rendered at its "0" frame — the real
    // tween (built in the per-layer animation loop below) takes it from there up to the
    // real value. Never starts showing the final number before the count has actually run.
    // Word-level color emphasis (found in the reference kinetic-typography ads: one word
    // — usually the last, often the product/benefit word — lands in the accent color
    // while the rest of the headline stays the base text color). Gated by a style flag so
    // it only applies where the brief wants that louder, punchier feel; purely a static
    // color on the span (not an animated property), so it costs nothing in the timeline
    // and can't fight the word's own GSAP entrance tween.
    const emphasizeWords = style.wordEmphasis && layer.role === 'headline';
    const body = layer.anim?.in?.kind === 'word-stagger'
      ? splitWords(layer.text).map((w, wi, arr) => {
          const emphasize = emphasizeWords && wi === arr.length - 1;
          const wordStyle = emphasize ? `display:inline-block;color:${theme?.accent || layer.style.color};` : 'display:inline-block;';
          return `<span id="${id}-w${wi}" class="word" style="${wordStyle}">${esc(w)}</span>`;
        }).join(' ')
      : layer.anim?.in?.kind === 'count-up' && layer.countUp
      ? esc(`${layer.countUp.prefix}0${layer.countUp.suffix}`)
      : esc(layer.text);
    // mask-reveal (corporate): the text renders fully formed and visible from the start —
    // it's the nested `${id}-mask` panel sitting on top of it (position:relative on this
    // wrapper so the mask's inset:0 resolves against the text's own box, not the page)
    // that's animated (in the per-layer loop below), wiping away to reveal what was
    // already there. `position:relative` only changes the containing-block math for the
    // mask; it doesn't affect this div's own left/top/xPercent/yPercent positioning.
    const maskPanel = layer.anim?.in?.kind === 'mask-reveal'
      ? `<div id="${id}-mask" style="position:absolute;inset:0;background:${theme?.accent || '#111'};transform-origin:100% 50%;"></div>`
      : '';
    const wrapperPos = maskPanel ? 'position:relative;' : '';
    return `<div id="${id}" class="layer text" style="${posStyle}${wrapperPos}font-size:${f};font-weight:${weight};letter-spacing:${style.tracking};${colorCss}text-align:${layer.style.align};${bg}${border}${radius}${padding}">${body}${maskPanel}</div>`;
  }
  if (layer.type === 'image') {
    const w = layer.size?.w || '70%', h = layer.size?.h || '40%';
    const r = Math.round((layer.radius || 0) * style.radius);
    const border = layer.border ? `border:${layer.border};` : '';
    // Ken Burns (spec section 6: "camera movement presets"): a continuous slow zoom over
    // the photo's full visible time, driven separately from the outer container's own
    // entrance/exit tween (built in the animation loop below). It needs its own element
    // (`${id}-kb`, one level inside the clipping/positioning container) rather than
    // reusing the outer div, or its GSAP scale tween would collide with — and silently
    // replace — whatever entrance transform (pop's scale, etc.) the outer div also gets.
    // Transform-origin stays centered (the CSS default) so it zooms toward the middle of
    // the photo, not a corner.
    const img = `<img src="${esc(layer.src)}" style="width:100%;height:100%;object-fit:${layer.fit || 'cover'};display:block;" />`;
    const inner = style.kenBurns ? `<div id="${id}-kb" style="width:100%;height:100%;">${img}</div>` : img;
    return `<div id="${id}" class="layer" style="${posStyle}width:${w};height:${h};border-radius:${r}px;overflow:hidden;${border}">
      ${inner}
    </div>`;
  }
  if (layer.type === 'shape') {
    const w = layer.size?.w || '10px', h = layer.size?.h || '10px';
    const radius = layer.shape === 'dot' ? '50%' : '2px';
    // draw-line (see applyDrawOnUnderline above): a real SVG line instead of a solid div,
    // so DrawSVGPlugin's `drawSVG` property has an actual stroke to animate. viewBox units
    // (0-100 x, 0-10 y) rather than real pixels — drawSVG works in percentages of the
    // path's own length ('0%' -> '100%'), so the exact pixel size doesn't matter; the
    // outer div (posStyle/w/h) still controls the real on-screen size, same as every other
    // shape layer, so this slots into the existing layout system unchanged.
    if (layer.anim?.in?.kind === 'draw-line') {
      return `<div id="${id}" class="layer" style="${posStyle}width:${w};height:${h};">` +
        `<svg viewBox="0 0 100 10" style="width:100%;height:100%;overflow:visible;display:block;" preserveAspectRatio="none">` +
        `<line id="${id}-line" x1="0" y1="5" x2="100" y2="5" stroke="${layer.color}" stroke-width="10" stroke-linecap="round" /></svg></div>`;
    }
    return `<div id="${id}" class="layer" style="${posStyle}width:${w};height:${h};border-radius:${radius};background:${layer.color};"></div>`;
  }
  return '';
}

// A style's "background treatment" (spec section 2) overrides what a block authored:
// minimalist flattens everything to a single solid; bold/commercial keep or promote a
// slow gradient drift; luxury keeps the block's own background but adds a vignette
// overlay (handled separately, see vignetteHtml below) rather than changing the base.
function resolveBackground(bg, style, theme) {
  if (style.background === 'flat') {
    return bg.type === 'solid' ? bg : { type: 'solid', color: bg.from };
  }
  if (style.background === 'gradient' && bg.type === 'solid' && bg.color === theme.bg) {
    // only promote a block's plain "default background" scene — a deliberate solid
    // accent background (e.g. product-showcase-split's full-bleed accent color) is a
    // real design choice and is left alone.
    return { type: 'gradient-drift', from: theme.bg, to: theme.bg2 };
  }
  return bg;
}

function sceneBackgroundCss(bg) {
  if (bg.type === 'solid') return `background:${bg.color};`;
  // gradient-drift: a slow-panning diagonal gradient; the pan itself is driven by the
  // timeline below (backgroundPosition tween), not a CSS animation, so it stays in sync.
  return `background-image:linear-gradient(135deg, ${bg.from}, ${bg.to}); background-size:220% 220%; background-position:0% 50%;`;
}

// Luxury's signature "depth" treatment: a soft radial vignette sitting above the scene's
// layers (last in DOM order = painted on top), darkening the edges without touching the
// content underneath. Never animated — depth should feel built-in, not like an effect.
function vignetteHtml(sceneId) {
  // deliberately NOT class="layer" — every .layer gets a one-time GSAP
  // xPercent:-50/yPercent:-50 transform for per-layer centering (see gsap.set below),
  // which this full-bleed inset:0 div must never receive, or it renders as an offset
  // rectangular band instead of a centered radial vignette.
  //
  // A real rendered-frame inspection (not a code review) caught visible banding on any
  // smooth gradient at this canvas size in this environment's headless/no-GPU Chrome —
  // reproduced it with a bare minimal page with zero engine code, so it is a software-
  // rasterizer limitation of the render environment, not a bug in this vignette's own
  // CSS (radial-gradient and this inset box-shadow banded identically). The real,
  // targeted fix is the film-grain overlay added below (grainHtml/style.filmGrain),
  // which dithers the banding away regardless of which technique produced the gradient.
  // Kept as box-shadow rather than reverting to radial-gradient only because it reads
  // slightly cleaner at the frame's very corners; it was not, on its own, the fix.
  // Alpha/spread brought down from an earlier, much heavier pass (0.55 alpha, 14vmin
  // spread): caught by actually watching a full export, not just spot-checking a frame —
  // stacked on a gradient-drift background that can legitimately pan toward a dark color
  // by scene-end, plus a layer that has already finished its own fade-out, the old values
  // produced a stretch of near-total black well before any scene transition even started.
  // This is lighter specifically so "moody" never tips into "looks broken".
  return `<div class="vignette-overlay" style="position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 18vmin 9vmin rgba(0,0,0,0.38);"></div>`;
}

// Film grain (spec section 6: "film grain, depth effects"): a static (non-animated —
// deterministic/seekable with zero extra cost) noise texture painted above everything
// else in a scene. Built as an inline SVG feTurbulence filter, not a shipped image
// asset, so it needs no network request and is identical every render. Low opacity and
// `mix-blend-mode:overlay` keep it a subtle texture, not visible static — and, found via
// the same real-frame inspection that caught the vignette banding above, it doubles as
// the actual fix for that banding: dithering breaks up gradient-tile seams regardless of
// which CSS technique produced the underlying gradient or which renderer drew it.
// NOTE: the filter reference below must be a literal '#n', not a pre-escaped '%23n' — the
// whole SVG string is passed through encodeURIComponent exactly once, right here, which
// escapes the '#' itself. Writing '%23n' in the source double-escapes it: the browser
// decodes the data URI back to literal text containing "%23n", which is not a valid
// local fragment reference, so the filter silently fails to apply and the <rect> falls
// back to SVG's default fill (solid black) — a bug caught only by actually looking at a
// rendered frame (it produced a uniform dim overlay with no visible noise texture at
// all, not a broken/missing image) and not something a code read would have caught.
const GRAIN_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
)}`;
function grainHtml() {
  return `<div class="grain-overlay" style="position:absolute;inset:0;pointer-events:none;background-image:url(&quot;${GRAIN_SVG}&quot;);background-size:220px 220px;opacity:0.09;mix-blend-mode:overlay;"></div>`;
}

/** Animation "kind" -> a GSAP `.fromTo` call description. Kept as a tiny fixed table —
 *  blocks may only use these, so the renderer never has to interpret free-form AI output. */
// Idle motion: without this, a layer enters, sits completely frozen for its whole hold,
// then exits — which reads as a slideshow with transitions bookending static slides, not
// as motion graphics (this is the exact complaint: watched output, not a guess). Real
// motion-design templates keep something moving at all times, even during a "hold" — a
// slow breathe, a slow drift. This adds a small continuous back-and-forth over the hold
// window, AFTER the entrance finishes and BEFORE the exit starts, so it never fights
// either. Deliberately NOT `repeat:-1` (infinite): a GSAP timeline containing an
// infinite-repeat child has an infinite `tl.duration()`, which would break anything
// relying on the plan's total duration (the export pipeline seeks/records to that length).
// Instead the repeat count is computed to roughly fill the real available span, then stop.
function idleMotionOp(id, startAt, endAt, variant) {
  const span = Math.max(0, endAt - startAt);
  if (span < 0.9) return null; // too short to read as intentional motion rather than a twitch
  // 'cta' is deliberately its own variant, not a reuse of 'shape': a call-to-action button
  // is the one element in the whole frame someone is meant to act on, so it gets a faster,
  // slightly bigger breathing pulse — the same "this is tappable" cue real app/ad buttons
  // use — rather than the slower, barely-there drift everything else gets.
  const half = variant === 'cta' ? 0.55 : variant === 'shape' ? 0.9 : 1.3; // one-way duration, seconds
  const cycles = Math.max(1, Math.floor(span / (half * 2)));
  const repeat = cycles - 1; // GSAP: total plays across the tween's life = repeat + 1
  const prop = variant === 'text' ? 'y' : 'scale';
  const toVal = variant === 'cta' ? 1.055 : variant === 'shape' ? 1.05 : -6;
  const fromObj = { [prop]: variant === 'text' ? 0 : 1 };
  const toObj = { [prop]: toVal, duration: half, ease: 'sine.inOut', yoyo: true, repeat };
  return `tl.fromTo('#${id}', ${JSON.stringify(fromObj)}, ${JSON.stringify(toObj)}, ${startAt.toFixed(3)});`;
}

function fromVars(kind) {
  switch (kind) {
    case 'rise-fade': return { autoAlpha: 0, y: 26 };
    case 'fade': return { autoAlpha: 0 };
    // a plain pixel nudge, not xPercent: xPercent is reserved for the constant -50%
    // centering set once on every layer (see gsap.set below) and must never be
    // touched by an individual animation, or the layer snaps to a top-left anchor.
    case 'slide-fade': return { autoAlpha: 0, x: -140 }; // direction applied by caller via sign
    case 'pop': return { autoAlpha: 0, scale: 0.6 };
    // scale-only pop: no autoAlpha component. For a layer that is the first thing to
    // appear in a scene that itself fades in via an autoAlpha-based transition (crossfade,
    // zoom-push), a normal 'pop' stacks TWO independent opacity ramps — the scene
    // container's own fade-in and this layer's own fade-in — multiplying together into a
    // much longer, much dimmer stretch than either alone. Found by watching a full real
    // export, not a single frame: the compounded dip read as several hundred ms of the
    // video going almost fully black right as the next scene was meant to be arriving.
    // This variant still gets the scale punch, but leaves opacity entirely to the scene
    // transition, so there is exactly one fade happening at a time.
    case 'pop-scale': return { scale: 0.6 };
    case 'wipe-x': return { scaleX: 0 };
    default: return { autoAlpha: 0 };
  }
}

// Which (if any) sound effect plays when a layer's "in" animation kind fires. Kept as a
// tiny fixed table, same spirit as `fromVars` — the renderer never interprets free-form
// input, it only ever reaches for one of these three (synthesized, unlicensed-free)
// sounds in web/public/sfx/.
function sfxForKind(kind) {
  switch (kind) {
    case 'pop': return { k: 'pop', v: 1 };
    case 'wipe-x': return { k: 'whoosh', v: 0.75 };
    case 'slide-fade': return { k: 'whoosh', v: 0.45 };
    default: return null;
  }
}

export function renderToHtml(plan, {
  gsapSrc = '/vendor/gsap/gsap.min.js', width = 1080, height = 1920,
  music = true, musicUrl = '/music/ambient-bed.wav',
  style: styleKey,
} = {}) {
  const style = resolveStyle(styleKey);
  const theme = plan.theme;
  const transition = resolveTransition(style.sceneTransition);
  const pace = style.paceMultiplier;
  // the base scene-to-scene transition length also scales with pace, so a "faster" style
  // (bold) gets snappier cuts, not just shorter holds.
  const transDur = 0.3 * pace;

  const scenesCss = [];
  const scenesHtml = [];
  const timelineOps = [];
  const sfxEvents = [];
  let t = 0; // seconds, cumulative
  // set true the moment any layer actually uses char-reveal — the SplitText <script> tag
  // (and its registerPlugin call) is only emitted when something in THIS plan needs it,
  // so a plain/bold/commercial render never pays for a plugin it doesn't use.
  let usesSplitText = false;
  // same reasoning as usesSplitText above: DrawSVGPlugin's script tag is only emitted
  // when a draw-line underline is actually present in this plan.
  let usesDrawSVG = false;

  plan.scenes.forEach((scene, si) => {
    const dur = (scene.durationMs / 1000) * pace;
    const sceneId = `scene-${si}`;
    const bg = resolveBackground(scene.background, style, theme || {});
    // wipe-x transitions keep every scene fully opaque (the clip-path reveal IS the
    // transition) — every other transition starts non-first scenes invisible/offscreen
    // and lets its own `enter` animation bring them in.
    // transitions that reveal via something other than opacity (a clip-path wipe/circle,
    // or a translated position) keep the scene fully opaque throughout and hide it some
    // other way instead — only autoAlpha-based transitions (crossfade, zoom-push) need
    // the scene to actually start invisible.
    const initialOpacity = si === 0 || OPAQUE_THROUGHOUT_TRANSITIONS.includes(style.sceneTransition) ? 1 : 0;
    scenesCss.push(`#${sceneId}{position:absolute;inset:0;opacity:${initialOpacity};${sceneBackgroundCss(bg)}}`);
    // computed once per scene, then used by BOTH the HTML (word spans or not) and the
    // animation loop below — they must never disagree about which layers are kinetic.
    const effectiveLayers = scene.layers.map((layer) => applyDrawOnUnderline(applyKineticHeadline(layer, style), style));
    const layersHtml = effectiveLayers.map((layer, li) => layerHtml(layer, li, si, style, theme)).join('\n');
    const vignette = style.background === 'vignette' ? vignetteHtml(sceneId) : '';
    // light sweep (luxury): a soft diagonal highlight painted above the scene's own layers,
    // same non-'layer' reasoning as the vignette overlay — it must never receive the
    // one-time per-layer centering transform. Built here (not retroactively string-spliced
    // into scenesHtml afterwards) specifically because every layer's own HTML already
    // contains '</div>' tags of its own — splicing by string-replacing the first '</div>'
    // found would corrupt the first layer's markup instead of closing the scene div.
    const lightSweep = style.lightSweep
      ? `<div class="light-sweep" style="position:absolute;inset:0;pointer-events:none;` +
        `background-image:linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%);` +
        `background-size:300% 300%;background-position:160% -60%;"></div>`
      : '';
    const grain = style.filmGrain ? grainHtml() : '';
    // Background decoration (see decor.js): small, slow-moving accent shapes that belong
    // to the scene as a whole, independent of any one layer's own choreography. Built
    // BEFORE layersHtml is placed in the markup (so it paints behind the real content,
    // not on top of it) and its ops are appended to the SAME shared timelineOps array the
    // rest of this function uses — same reasoning as every other scene-level animation
    // here (background drift, light sweep): one timeline, frame-seekable, no exceptions.
    const decor = decorHtml(sceneId, style, theme || {}, t, dur);
    timelineOps.push(...decor.ops);
    scenesHtml.push(`<div id="${sceneId}" class="scene">${decor.html}\n${layersHtml}\n${vignette}${lightSweep}${grain}</div>`);

    // scene-to-scene transition (skip entering scene 0, it's visible from the start).
    // enter and exit run over the exact SAME window [t, t+transDur] — not one after the
    // other — so the outgoing scene is fading out WHILE the incoming one fades in. Found
    // via the spec's own required check (inspecting an actual rendered frame at a
    // transition midpoint, not just the scene holds): running them sequentially instead
    // made every crossfade visibly dip almost to pure black at the midpoint, which is
    // exactly the defect the spec calls out by name ("do not simply animate every scene
    // out, display an empty background, and animate the next scene in").
    if (si > 0) {
      timelineOps.push(transition.enter(sceneId, t, transDur));
      const prevId = `scene-${si - 1}`;
      const exitOp = transition.exit(prevId, t, transDur);
      if (exitOp) timelineOps.push(exitOp);
    }
    // background drift over the scene's hold
    if (bg.type === 'gradient-drift') {
      timelineOps.push(`tl.to('#${sceneId}', {backgroundPosition:'100% 50%', duration:${dur.toFixed(3)}, ease:'none'}, ${t.toFixed(3)});`);
    }

    // a soft open cue, and a closing cue over the last scene — on top of (not instead of)
    // whatever that scene's own layers already trigger below.
    if (si === 0) sfxEvents.push({ k: 'chime', t: 0.04, v: 0.8 });
    if (si === plan.scenes.length - 1) sfxEvents.push({ k: 'chime', t: t + 0.1, v: 0.7 });

    effectiveLayers.forEach((layer, li) => {
      const id = `l-${si}-${li}`;
      const inAt = t + (layer.anim.in.atMs / 1000) * pace;
      const inDur = (layer.anim.in.durationMs / 1000) * pace;

      if (layer.anim.in.kind === 'word-stagger') {
        // kinetic typography: each word is its own target, staggered — the outer
        // container (#${id}) is intentionally never tweened here (layerHtml rendered it
        // already visible; only the words inside carry the entrance). A fixed, short
        // per-word stagger — not proportional to word count — so a long headline doesn't
        // take disproportionately longer to finish revealing than a short one.
        const words = splitWords(layer.text);
        const staggerMs = 90 * pace;
        const wordDur = Math.max(0.18, Math.min(0.32, inDur));
        words.forEach((_, wi) => {
          const wAt = inAt + (wi * staggerMs) / 1000;
          timelineOps.push(`tl.fromTo('#${id}-w${wi}', {autoAlpha:0, y:18}, {autoAlpha:1, y:0, duration:${wordDur.toFixed(3)}, ease:'${style.ease}'}, ${wAt.toFixed(3)});`);
        });
        const sfx = sfxForKind('word-stagger');
        if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });
        const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
        const outAt = t + holdUntil;
        if (layer.anim.out) {
          const outDur = (layer.anim.out.durationMs / 1000) * pace;
          timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
        }
        // the container itself was never tweened above (only the individual words were) —
        // safe to give it a slow idle bob for the rest of the hold, once every word has
        // finished landing, so the headline keeps a hint of life instead of going static.
        const lastWordIn = inAt + ((words.length - 1) * staggerMs) / 1000 + wordDur;
        const idleOp = idleMotionOp(id, lastWordIn, outAt, 'text');
        if (idleOp) timelineOps.push(idleOp);
        return; // word-stagger is fully handled — skip the single-element path below
      }

      if (layer.anim.in.kind === 'char-reveal') {
        // luxury's restrained per-character reveal (see applyKineticHeadline above). Uses
        // the real GSAP SplitText plugin rather than hand-splitting the string ourselves
        // (as word-stagger does) because SplitText runs against the live, already-laid-out
        // DOM — it gets line-wrapping, punctuation and kerning right automatically, which
        // a naive string split can't. Built here (not pre-split in layerHtml) because
        // SplitText needs the element to already be in the real DOM to measure it.
        usesSplitText = true;
        const staggerS = 0.018 * pace;
        // Root cause of the garbled first attempt: metallic text (background-clip:text on
        // the PARENT div, see layerHtml) clips the parent's own background against its own
        // text content. SplitText replaces that text content with child <span>s, so the
        // parent has nothing left to clip, and the spans inherit `color:transparent` with
        // no gradient of their own — net result, corrupted/invisible glyphs. The fix:
        // whenever this layer also gets the metallic treatment, re-apply the exact same
        // gradient-clip styling directly to each char span once SplitText creates them,
        // instead of leaving it only on the now-text-less parent.
        const useMetallicHere = style.metallicText && !layer.style.bg && (layer.role === 'headline' || layer.role === 'hook');
        const metallicCharCss = useMetallicHere
          ? `c.style.background='linear-gradient(135deg, #fff 0%, ${layer.style.color} 55%, #fff 100%)';` +
            `c.style.webkitBackgroundClip='text';c.style.backgroundClip='text';` +
            `c.style.color='transparent';c.style.webkitTextFillColor='transparent';`
          : '';
        const charStyleFix = metallicCharCss ? `sp.chars.forEach(function(c){${metallicCharCss}});` : '';
        timelineOps.push(
          `(function(){var sp=SplitText.create('#${id}',{type:'chars'});${charStyleFix}` +
          `gsap.set(sp.chars,{autoAlpha:0,y:10,filter:'blur(6px)'});` +
          `tl.to(sp.chars,{autoAlpha:1,y:0,filter:'blur(0px)',duration:${(inDur * 0.6).toFixed(3)},` +
          `stagger:${staggerS.toFixed(4)},ease:'${style.ease}'},${inAt.toFixed(3)});})();`
        );
        const sfx = sfxForKind('rise-fade');
        if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });
        const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
        const outAt = t + holdUntil;
        if (layer.anim.out) {
          const outDur = (layer.anim.out.durationMs / 1000) * pace;
          timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
        }
        // SplitText restructured the children but left the parent #id itself alone — safe
        // to idle-bob the parent once the char reveal has finished landing.
        const idleOp = idleMotionOp(id, inAt + inDur * 0.6, outAt, 'text');
        if (idleOp) timelineOps.push(idleOp);
        return; // char-reveal is fully handled — skip the single-element path below
      }

      if (layer.anim.in.kind === 'count-up' && layer.countUp) {
        // counter (spec section 4): the container itself is never tweened for
        // opacity/position (layerHtml already rendered it visible, at its "0" frame) —
        // the whole entrance IS the number climbing to its real value. Driven by tweening
        // a plain object's numeric property and writing the formatted text back into the
        // DOM on every tick, since GSAP has no built-in "animate this text content" — an
        // IIFE keeps the counter object scoped to just this one layer's tween.
        const { prefix, value, suffix } = layer.countUp;
        // the container has no fromTo of its own (unlike every other entrance kind), so
        // without this it would sit visible at its "0" frame from the very start of the
        // scene instead of only from its own entrance time — a quick fade-in alongside
        // the count fixes that and reads as a nice bit of polish in its own right.
        timelineOps.push(`tl.fromTo('#${id}', {autoAlpha:0}, {autoAlpha:1, duration:0.15}, ${inAt.toFixed(3)});`);
        timelineOps.push(
          `(function(){var c={v:0};tl.to(c,{v:${value},duration:${inDur.toFixed(3)},ease:'${style.ease}',` +
          `onUpdate:function(){var el=document.getElementById('${id}');if(el)el.textContent=${JSON.stringify(prefix)}+Math.round(c.v)+${JSON.stringify(suffix)};}},` +
          `${inAt.toFixed(3)});})();`
        );
        const sfx = sfxForKind('count-up');
        if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });
        if (layer.anim.out) {
          const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
          const outAt = t + holdUntil;
          const outDur = (layer.anim.out.durationMs / 1000) * pace;
          timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
        }
        return; // count-up is fully handled — skip the single-element path below
      }

      if (layer.anim.in.kind === 'draw-line') {
        // draw-on underline (see applyDrawOnUnderline + layerHtml above): the outer div
        // (#id) is rendered already visible/full-size by layerHtml — same "container is
        // just a positioning wrapper" pattern as word-stagger/char-reveal — and the whole
        // entrance is DrawSVGPlugin stroking the inner <line> from 0% to 100% of its own
        // length. A plain autoAlpha fade-in on the outer div keeps it invisible until the
        // stroke actually starts animating (otherwise the full straight line would be
        // visible from frame 1 while nothing is "drawing" yet).
        usesDrawSVG = true;
        // Same fix as count-up's own fromTo above, and for the same reason: GSAP's
        // immediateRender applies a fromTo's "from" state the instant it's created, and
        // that value then persists for every seek() before this tween's own start time —
        // so a `fromTo({autoAlpha:0}->{autoAlpha:1})` starting at inAt correctly keeps the
        // container invisible for every earlier frame, where `tl.set` (an instant set with
        // no "from") would instead flash the fully-drawn line from frame 0.
        timelineOps.push(`tl.fromTo('#${id}', {autoAlpha:0}, {autoAlpha:1, duration:0.1}, ${inAt.toFixed(3)});`);
        timelineOps.push(`tl.fromTo('#${id}-line', {drawSVG:'0%'}, {drawSVG:'100%', duration:${inDur.toFixed(3)}, ease:'${style.ease}'}, ${inAt.toFixed(3)});`);
        const sfx = sfxForKind('wipe-x');
        if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });
        const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
        const outAt = t + holdUntil;
        if (layer.anim.out) {
          const outDur = (layer.anim.out.durationMs / 1000) * pace;
          timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
        }
        return; // draw-line is fully handled — skip the single-element path below
      }

      if (layer.anim.in.kind === 'mask-reveal') {
        // mask-reveal (see applyKineticHeadline + layerHtml above): the outer div (#id) is
        // rendered already visible/full-size and full TEXT by layerHtml — same "container
        // is just a positioning wrapper" pattern as word-stagger/char-reveal/draw-line —
        // and the whole entrance is the nested `${id}-mask` panel shrinking away
        // (scaleX 1->0, anchored at its right edge via the transform-origin already set in
        // the markup) to reveal the real text that was sitting beneath it all along. A
        // quick autoAlpha fade-in on the outer div (same 0.1s pattern as draw-line) keeps
        // the solid mask panel itself from popping into view before this layer's own
        // entrance time.
        timelineOps.push(`tl.fromTo('#${id}', {autoAlpha:0}, {autoAlpha:1, duration:0.1}, ${inAt.toFixed(3)});`);
        timelineOps.push(`tl.fromTo('#${id}-mask', {scaleX:1}, {scaleX:0, duration:${inDur.toFixed(3)}, ease:'${style.ease}'}, ${(inAt + 0.1).toFixed(3)});`);
        const sfx = sfxForKind('wipe-x');
        if (sfx) sfxEvents.push({ k: sfx.k, t: inAt + 0.1, v: sfx.v });
        const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
        const outAt = t + holdUntil;
        if (layer.anim.out) {
          const outDur = (layer.anim.out.durationMs / 1000) * pace;
          timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
        }
        return; // mask-reveal is fully handled — skip the single-element path below
      }

      const from = fromVars(layer.anim.in.kind);
      // General guard, not a per-block patch: if this layer's own entrance starts while
      // the SCENE containing it is still being faded in by an autoAlpha-based transition
      // (crossfade, zoom-push), don't ALSO fade this layer's own opacity from 0 — every
      // block's first layer enters with atMs in the 80-200ms range, well inside a typical
      // ~300-400ms transDur, so without this every single block would double-fade the
      // instant it's the first content into a crossfading scene. Found via one concrete
      // repro (product-showcase-frame's photo going almost invisible for the better part
      // of a second), but the two-independent-opacity-ramps mechanism applies identically
      // to every block's opening layer, not just that one — so the fix belongs here, once,
      // rather than copied into every block file. Transform (scale/position) still
      // animates; only the redundant opacity ramp is dropped, leaving the scene's own
      // transition as the sole fade.
      if (si > 0 && !OPAQUE_THROUGHOUT_TRANSITIONS.includes(style.sceneTransition) && inAt < t + transDur) {
        delete from.autoAlpha;
      }
      if (layer.anim.in.kind === 'slide-fade' && layer.anim.in.from === 'right') from.x = 140;
      // "animation personality" (spec section 2/7): every style has its own default ease,
      // plus a distinct one for "pop" entrances — luxury/minimalist deliberately reuse
      // their plain ease for pop too, since bouncy overshoot reads as playful, not premium.
      const ease = (layer.anim.in.kind === 'pop' || layer.anim.in.kind === 'pop-scale') ? style.popEase : style.ease;
      // optional static rotation (e.g. a corner "ribbon" badge) — set via GSAP's own
      // `rotation` prop on both from/to, so it composes correctly with the one-time
      // xPercent/yPercent centering below instead of being wiped out like a plain CSS
      // transform would be (see the vignette bug this exact pattern caused and fixed).
      if (layer.rotate) { from.rotation = layer.rotate; }
      // rounded to avoid long floating-point tails once `pace` has been multiplied in
      // (e.g. 0.42 * 1.18 === 0.49559999999999993) ending up in the generated script.
      const toVars = { autoAlpha: 1, y: 0, x: 0, scale: 1, scaleX: 1, duration: Math.round(inDur * 1000) / 1000, ease };
      if (layer.rotate) toVars.rotation = layer.rotate;
      // "to" always restates every animatable prop at its rest value — xPercent/yPercent
      // are deliberately absent here (and from every `from` above): they're owned by the
      // one-time gsap.set() below and must stay untouched by every later tween.
      timelineOps.push(`tl.fromTo('#${id}', ${JSON.stringify(from)}, ${JSON.stringify(toVars)}, ${inAt.toFixed(3)});`);
      const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
      const outAt = t + holdUntil;
      if (layer.anim.out) {
        const outDur = (layer.anim.out.durationMs / 1000) * pace;
        timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
      }
      const sfx = sfxForKind(layer.anim.in.kind);
      if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });

      // Ken Burns: runs on its own independent element (see layerHtml) over the scene's
      // whole hold, linear ('none' ease) so the drift reads as continuous camera movement
      // rather than something that eases in/out like a content entrance would.
      if (layer.type === 'image' && style.kenBurns) {
        timelineOps.push(`tl.fromTo('#${id}-kb', {scale:1}, {scale:1.12, duration:${dur.toFixed(3)}, ease:'none'}, ${t.toFixed(3)});`);
      } else {
        // Every other layer (and an image with no Ken Burns) gets a small idle bob/breathe
        // instead of sitting perfectly frozen for its whole hold — see idleMotionOp above.
        // This is the direct fix for "it's a text slideshow, not motion graphics": entrance
        // + frozen hold + exit is exactly a slideshow; something moving throughout the
        // hold is what reads as motion design instead.
        const variant = layer.role === 'cta' ? 'cta' : layer.type === 'shape' ? 'shape' : 'text';
        const idleOp = idleMotionOp(id, inAt + inDur, outAt, variant);
        if (idleOp) timelineOps.push(idleOp);
      }
    });

    // the sweep's own motion (a cheap, common "premium" cue, the same trick as a
    // shimmering logo reveal): drifts once across the hold, starting slightly in so it
    // doesn't visually collide with the scene's own entrance transition.
    if (style.lightSweep) {
      timelineOps.push(`tl.to('#${sceneId} .light-sweep', {backgroundPosition:'-60% 160%', duration:${(dur * 0.8).toFixed(3)}, ease:'power1.inOut'}, ${(t + dur * 0.1).toFixed(3)});`);
    }

    t += dur;
  });

  const totalDuration = t;

  // only the one SplitText tag is ever conditionally included — the other vendored
  // plugins (DrawSVG/MorphSVG/Flip/CustomEase) aren't used by any block yet.
  const splitTextSrc = gsapSrc.replace(/gsap\.min\.js$/, 'SplitText.min.js');
  const drawSvgSrc = gsapSrc.replace(/gsap\.min\.js$/, 'DrawSVGPlugin.min.js');
  const pluginScripts = [
    usesSplitText ? `<script src="${splitTextSrc}"></script>` : '',
    usesDrawSVG ? `<script src="${drawSvgSrc}"></script>` : '',
  ].filter(Boolean).join('\n');
  const pluginRegister = [
    usesSplitText ? 'SplitText' : '',
    usesDrawSVG ? 'DrawSVGPlugin' : '',
  ].filter(Boolean);
  const pluginRegisterJs = pluginRegister.length ? `gsap.registerPlugin(${pluginRegister.join(', ')});` : '';

  return `<!DOCTYPE html><html><head><meta charset="utf-8" />
<script src="${gsapSrc}"></script>
${pluginScripts}
<style>
  html,body{margin:0;padding:0;background:#000;overflow:hidden;}
  #stage{position:relative;width:${width}px;height:${height}px;font-family:'Inter','Helvetica Neue',Arial,sans-serif;}
  .scene{will-change:opacity,background-position;}
  .layer{position:absolute;white-space:pre-wrap;word-break:break-word;}
  .layer.text{max-width:88%;line-height:1.15;}
  ${scenesCss.join('\n  ')}
</style></head>
<body>
<div id="stage">
${scenesHtml.join('\n')}
</div>
<script>
  // sound effects are precomputed here (not pushed live during playback) because the
  // export pipeline reads window.__sfx once, right after this document loads, before any
  // frame is captured — see web/src/lib/exportVideo.js.
  window.__sfx = ${JSON.stringify(sfxEvents)};
  window.ADFLASH_DATA = { ${music ? `music: { url: ${JSON.stringify(musicUrl)} }` : ''} };
  // every layer is centered on its x/y position via xPercent/yPercent, set ONCE here and
  // never touched again — all later tweens animate x/y/scale, which GSAP composes with
  // this, instead of replacing it.
  gsap.set('.layer', { xPercent: -50, yPercent: -50 });
  ${pluginRegisterJs}
  var tl = gsap.timeline({ paused: true });
  ${timelineOps.join('\n  ')}
  tl.duration(${totalDuration.toFixed(3)});
  window.__timeline = tl;
</script>
</body></html>`;
}
