// Turns a director plan (theme + scenes of layers) into the single self-contained HTML
// document the capture pipeline expects: it loads this in a hidden iframe and drives
// animation by calling `window.__timeline.seek(t)` frame by frame, so everything here
// must be driven by ONE GSAP timeline assigned to `window.__timeline` — nothing may
// animate on its own clock (setTimeout/CSS transitions/CSS @keyframes), or it will be
// out of sync with the frames being captured.

import { resolveStyle } from './styles.js';
import { resolveTransition } from './transitions.js';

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
  if (!style.kineticHeadline) return layer;
  if (layer.type !== 'text' || layer.role !== 'headline') return layer;
  if (layer.anim?.in?.kind !== 'rise-fade' && layer.anim?.in?.kind !== 'pop') return layer;
  return { ...layer, anim: { ...layer.anim, in: { ...layer.anim.in, kind: 'word-stagger' } } };
}

// clamp a block-authored font-weight by the active style's weightBoost (e.g. luxury
// trims weight down for an editorial feel; bold pushes it up) without ever leaving the
// 400-900 range CSS actually supports.
function styledWeight(weight, style) {
  return Math.max(400, Math.min(900, Math.round((weight || 700) + (style.weightBoost || 0))));
}

function layerHtml(layer, i, sceneIdx, style) {
  const id = `l-${sceneIdx}-${i}`;
  // Centering is done by GSAP (xPercent/yPercent, set once below), not by a CSS
  // `transform`, because any GSAP tween on this element (x, y, scale...) replaces the
  // whole transform rather than composing with a plain CSS one.
  const posStyle = `left:${layer.position.x};top:${layer.position.y};`;
  if (layer.type === 'text') {
    const f = FONT_SIZE[layer.style.size] || FONT_SIZE.md;
    // optional chip/card look (used by some blocks for tags, CTAs, bordered offers) — a
    // plain text layer (no bg/border) renders exactly as before.
    const bg = layer.style.bg ? `background:${layer.style.bg};` : '';
    const border = layer.style.border ? `border:${layer.style.border};` : '';
    // the active style scales every block-authored corner radius by the same factor, so
    // "shape language" (sharp vs. heavily rounded) is consistent across every block
    // without each block having to know which style is active.
    const radius = layer.style.radius != null ? `border-radius:${Math.round(layer.style.radius * style.radius)}px;` : '';
    const padding = layer.style.bg || layer.style.border ? 'padding:0.5em 1em;' : '';
    const weight = styledWeight(layer.style.weight, style);
    // kinetic typography (spec section 4): "word-by-word reveals". Each word gets its own
    // span (and its own GSAP tween, built in the main animation loop below) instead of
    // the layer animating in as one block of text. The outer div itself is never
    // animated in this mode — it's just a static positioning/sizing wrapper — so it's
    // rendered already visible; only the words inside carry the entrance.
    // count-up (spec section 4: counters): starts rendered at its "0" frame — the real
    // tween (built in the per-layer animation loop below) takes it from there up to the
    // real value. Never starts showing the final number before the count has actually run.
    const body = layer.anim?.in?.kind === 'word-stagger'
      ? splitWords(layer.text).map((w, wi) => `<span id="${id}-w${wi}" class="word" style="display:inline-block;">${esc(w)}</span>`).join(' ')
      : layer.anim?.in?.kind === 'count-up' && layer.countUp
      ? esc(`${layer.countUp.prefix}0${layer.countUp.suffix}`)
      : esc(layer.text);
    return `<div id="${id}" class="layer text" style="${posStyle}font-size:${f};font-weight:${weight};letter-spacing:${style.tracking};color:${layer.style.color};text-align:${layer.style.align};${bg}${border}${radius}${padding}">${body}</div>`;
  }
  if (layer.type === 'image') {
    const w = layer.size?.w || '70%', h = layer.size?.h || '40%';
    const r = Math.round((layer.radius || 0) * style.radius);
    const border = layer.border ? `border:${layer.border};` : '';
    return `<div id="${id}" class="layer" style="${posStyle}width:${w};height:${h};border-radius:${r}px;overflow:hidden;${border}">
      <img src="${esc(layer.src)}" style="width:100%;height:100%;object-fit:${layer.fit || 'cover'};display:block;" />
    </div>`;
  }
  if (layer.type === 'shape') {
    const w = layer.size?.w || '10px', h = layer.size?.h || '10px';
    const radius = layer.shape === 'dot' ? '50%' : '2px';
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
  return `<div class="vignette-overlay" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%);"></div>`;
}

/** Animation "kind" -> a GSAP `.fromTo` call description. Kept as a tiny fixed table —
 *  blocks may only use these, so the renderer never has to interpret free-form AI output. */
function fromVars(kind) {
  switch (kind) {
    case 'rise-fade': return { autoAlpha: 0, y: 26 };
    case 'fade': return { autoAlpha: 0 };
    // a plain pixel nudge, not xPercent: xPercent is reserved for the constant -50%
    // centering set once on every layer (see gsap.set below) and must never be
    // touched by an individual animation, or the layer snaps to a top-left anchor.
    case 'slide-fade': return { autoAlpha: 0, x: -140 }; // direction applied by caller via sign
    case 'pop': return { autoAlpha: 0, scale: 0.6 };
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
    const OPAQUE_THROUGHOUT = ['wipe-x', 'iris-circle', 'slide-push'];
    const initialOpacity = si === 0 || OPAQUE_THROUGHOUT.includes(style.sceneTransition) ? 1 : 0;
    scenesCss.push(`#${sceneId}{position:absolute;inset:0;opacity:${initialOpacity};${sceneBackgroundCss(bg)}}`);
    // computed once per scene, then used by BOTH the HTML (word spans or not) and the
    // animation loop below — they must never disagree about which layers are kinetic.
    const effectiveLayers = scene.layers.map((layer) => applyKineticHeadline(layer, style));
    const layersHtml = effectiveLayers.map((layer, li) => layerHtml(layer, li, si, style)).join('\n');
    const vignette = style.background === 'vignette' ? vignetteHtml(sceneId) : '';
    scenesHtml.push(`<div id="${sceneId}" class="scene">${layersHtml}\n${vignette}</div>`);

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
        if (layer.anim.out) {
          const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
          const outAt = t + holdUntil;
          const outDur = (layer.anim.out.durationMs / 1000) * pace;
          timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
        }
        return; // word-stagger is fully handled — skip the single-element path below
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

      const from = fromVars(layer.anim.in.kind);
      if (layer.anim.in.kind === 'slide-fade' && layer.anim.in.from === 'right') from.x = 140;
      // "animation personality" (spec section 2/7): every style has its own default ease,
      // plus a distinct one for "pop" entrances — luxury/minimalist deliberately reuse
      // their plain ease for pop too, since bouncy overshoot reads as playful, not premium.
      const ease = layer.anim.in.kind === 'pop' ? style.popEase : style.ease;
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
      if (layer.anim.out) {
        const holdUntil = layer.anim.hold?.untilMs ? (layer.anim.hold.untilMs / 1000) * pace : (dur - transDur);
        const outAt = t + holdUntil;
        const outDur = (layer.anim.out.durationMs / 1000) * pace;
        timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
      }
      const sfx = sfxForKind(layer.anim.in.kind);
      if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });
    });

    t += dur;
  });

  const totalDuration = t;

  return `<!DOCTYPE html><html><head><meta charset="utf-8" />
<script src="${gsapSrc}"></script>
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
  var tl = gsap.timeline({ paused: true });
  ${timelineOps.join('\n  ')}
  tl.duration(${totalDuration.toFixed(3)});
  window.__timeline = tl;
</script>
</body></html>`;
}
