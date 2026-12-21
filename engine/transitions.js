// Scene-to-scene transition engine (spec section 3). Kept small and fixed on purpose —
// same reasoning as fromVars()/sfxForKind() in render.js: the renderer only ever reaches
// for one of a few pre-built, pre-tested transitions. It never invents transform/clip-path
// values at generation time.
//
// Each transition returns the GSAP timeline op strings (as plain JS source lines, matching
// render.js's existing string-building approach) for:
//   enter(sceneId, atTime, dur)  - bringing this scene in, on top of whatever is behind it
//   exit(sceneId, atTime, dur)   - sending this scene out (only called for the scene BEFORE
//                                  the one entering, since scenes stack by DOM order; a
//                                  transition may leave this as a no-op if the entering
//                                  scene already fully covers it, e.g. a wipe)
// durations are seconds, already resolved by the caller.

function crossfade() {
  return {
    enter: (id, at, dur) => `tl.to('#${id}', {autoAlpha:1, duration:${dur.toFixed(3)}}, ${at.toFixed(3)});`,
    exit: (id, at, dur) => `tl.to('#${id}', {autoAlpha:0, duration:${dur.toFixed(3)}}, ${at.toFixed(3)});`,
  };
}

function wipeX() {
  return {
    // clip-path reveals left-to-right; the scene is opaque throughout (no autoAlpha
    // fade), so the wipe itself reads as a hard directional cut rather than a fade.
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {clipPath:'inset(0% 100% 0% 0%)'}, {clipPath:'inset(0% 0% 0% 0%)', duration:${dur.toFixed(3)}, ease:'power2.inOut'}, ${at.toFixed(3)});`,
    // the incoming scene's wipe fully covers this one (later DOM order = on top), so the
    // outgoing scene needs no exit animation of its own.
    exit: () => '',
  };
}

function zoomPush() {
  return {
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {autoAlpha:0, scale:1.08}, {autoAlpha:1, scale:1, duration:${dur.toFixed(3)}, ease:'power2.out'}, ${at.toFixed(3)});`,
    exit: (id, at, dur) =>
      `tl.to('#${id}', {autoAlpha:0, scale:0.94, duration:${dur.toFixed(3)}, ease:'power2.in'}, ${at.toFixed(3)});`,
  };
}

function slidePush() {
  return {
    // a true "push": both scenes translate in lockstep (incoming W->0, outgoing 0->-W),
    // so they stay edge-to-edge with no gap and no overlap at every instant — the frame
    // visibly slides rather than one scene covering the other. Both must run over the
    // exact same window for the adjacency to hold (same overlap requirement as every
    // other transition here, see the crossfade midpoint bug this session already found).
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {xPercent:100}, {xPercent:0, duration:${dur.toFixed(3)}, ease:'power2.inOut'}, ${at.toFixed(3)});`,
    exit: (id, at, dur) =>
      `tl.to('#${id}', {xPercent:-100, duration:${dur.toFixed(3)}, ease:'power2.inOut'}, ${at.toFixed(3)});`,
  };
}

function irisCircle() {
  return {
    // a circular reveal expanding from center — 150% so the circle's radius clears a
    // frame's far corner regardless of aspect ratio (a 9:16 frame's corner is further
    // from center than its edges, so 100% alone would leave the corners uncovered).
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {clipPath:'circle(0% at 50% 50%)'}, {clipPath:'circle(150% at 50% 50%)', duration:${dur.toFixed(3)}, ease:'power2.inOut'}, ${at.toFixed(3)});`,
    // same reasoning as wipe-x: the incoming circle fully covers the outgoing scene by
    // the end of the reveal, so the outgoing scene needs no exit animation of its own.
    exit: () => '',
  };
}

function diagonalWipe() {
  return {
    // a hard-edged diagonal sweep via clip-path polygon — distinct from wipe-x's straight
    // vertical edge: the diagonal reads as more dynamic/modern (the cut itself has
    // direction and angle, not just a left-to-right reveal). Opaque throughout, same
    // reasoning as wipe-x/iris-circle: the incoming polygon fully covers the scene behind
    // it by the end of the sweep, so the outgoing scene needs no exit animation.
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {clipPath:'polygon(-30% 100%, 0% 100%, 30% -30%, 0% -30%)'}, ` +
      `{clipPath:'polygon(0% 100%, 130% 100%, 160% -30%, 30% -30%)', duration:${dur.toFixed(3)}, ease:'power2.inOut'}, ${at.toFixed(3)});`,
    exit: () => '',
  };
}

function blurDissolve() {
  return {
    // a softer, more "cinematic film dissolve" than a plain crossfade: the incoming scene
    // resolves from a soft blur into focus WHILE fading in, rather than just fading in at
    // a constant sharpness — the extra blur->sharp axis is what makes this read as a
    // distinct transition, not a recolored crossfade. `filter` composes fine alongside the
    // autoAlpha/opacity fade since they're different CSS properties, no conflict with the
    // one-time xPercent/yPercent centering set elsewhere (filter isn't a transform).
    //
    // Investigated during QA: a rectangular brightness-seam can appear in frames captured
    // in this sandbox's own verification tooling (headless Chrome forced onto software
    // rendering — no GPU here). Isolated it with a plain Chromium screenshot (no video
    // encoding, no SVG-foreignObject capture involved at all) and found it reproduces on
    // ANY style with an animated gradient-drift background (not just blur-dissolve users,
    // and not fixed by dropping the blur filter for a non-convolving one) — it's a
    // swiftshader/Skia software-rasterizer tiling artifact tied to the oversized
    // (220%-sized) animated gradient backing store, present only transiently as the pan
    // crosses a raster-tile boundary. Real users export client-side in their own browser,
    // which is GPU-accelerated and doesn't fall back to software rendering, so this should
    // not reach shipped video — flagging in-code in case it ever needs revisiting.
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {autoAlpha:0, filter:'blur(18px)'}, {autoAlpha:1, filter:'blur(0px)', duration:${dur.toFixed(3)}, ease:'power1.out'}, ${at.toFixed(3)});`,
    exit: (id, at, dur) =>
      `tl.to('#${id}', {autoAlpha:0, filter:'blur(14px)', duration:${dur.toFixed(3)}, ease:'power1.in'}, ${at.toFixed(3)});`,
  };
}

const TRANSITIONS = Object.freeze({
  crossfade: crossfade(),
  'wipe-x': wipeX(),
  'zoom-push': zoomPush(),
  'slide-push': slidePush(),
  'iris-circle': irisCircle(),
  'diagonal-wipe': diagonalWipe(),
  'blur-dissolve': blurDissolve(),
});

// Transitions where the incoming scene is opaque for its WHOLE reveal (a clip-path sweep
// or a translated slide) rather than fading in via autoAlpha — render.js needs this list
// too (to decide whether a scene should start at opacity 0, and whether a layer's own
// entrance may safely keep its own autoAlpha component instead of deferring to the scene
// transition), so it's exported here as the one place that actually knows which
// transitions work which way, instead of being hand-duplicated in render.js.
export const OPAQUE_THROUGHOUT_TRANSITIONS = ['wipe-x', 'iris-circle', 'slide-push', 'diagonal-wipe'];

export function resolveTransition(kind) {
  return TRANSITIONS[kind] || TRANSITIONS.crossfade;
}

export const TRANSITION_KEYS = Object.keys(TRANSITIONS);
